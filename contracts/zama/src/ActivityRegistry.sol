// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title ActivityRegistry — onchain activity log for BNPay.
/// @notice Users record payment-related actions; each user can only read
///         their own entries. Amounts flagged confidential are stored as 0
///         onchain so no plaintext value leaks through the registry.
contract ActivityRegistry {
    enum Kind {
        PUBLIC_TRANSFER,
        CONFIDENTIAL_TRANSFER,
        SPENDING_LIMIT,
        SPENDING_CHECK,
        OTHER
    }

    enum Privacy {
        PUBLIC,
        CONFIDENTIAL
    }

    struct Entry {
        uint256 id;
        address user;
        Kind kind;
        bytes32 refId; // transaction hash or request id
        address counterparty;
        uint256 amount; // 0 when privacy == CONFIDENTIAL
        Privacy privacy;
        bool incoming; // true = received, false = sent/self action
        uint256 timestamp;
    }

    uint256 public nextId;
    mapping(address => uint256) public activityCount;
    mapping(address => mapping(uint256 => Entry)) private _entries;

    // Payment-request lifecycle: requestId (bytes32) -> status.
    // 0 = none/unknown, 1 = pending, 2 = paid, 3 = cancelled.
    // Expiry is evaluated client-side from the request payload.
    mapping(bytes32 => uint8) public requestStatus;
    mapping(bytes32 => uint256) public requestStatusAt;

    event RequestStatusChanged(bytes32 indexed requestId, uint8 status, uint256 timestamp);

    /// @notice Full payment-request record stored onchain so both the
    ///         requester and the payer can see it without local storage.
    struct PaymentRequestRecord {
        bytes32 id;          // keccak256 of the request's requestId string
        address requester;   // who created the request (msg.sender)
        address payer;       // who opened/paid it (address(0) until attached)
        uint256 amount;      // smallest units; 0 = any amount
        uint8 tokenKind;     // 0 = public, 1 = confidential
        uint256 expiresAt;
        uint8 status;        // 0 unknown, 1 pending, 2 paid, 3 cancelled
        uint256 createdAt;
        bytes payload;       // base64url-encoded signed payment request
    }

    mapping(bytes32 => PaymentRequestRecord) public requests;
    /// @notice requestIds created by each user (requester side).
    mapping(address => bytes32[]) public userRequests;
    /// @notice requestIds each user is paying (payer side).
    mapping(address => bytes32[]) public payerRequests;

    event RequestCreated(bytes32 indexed requestId, address indexed requester);
    event PayerAttached(bytes32 indexed requestId, address indexed payer);

    event ActivityRecorded(
        uint256 indexed id,
        address indexed user,
        Kind kind,
        bytes32 refId,
        address counterparty,
        Privacy privacy,
        uint256 timestamp
    );

    /// @notice Record an action for msg.sender. For confidential entries,
    ///         pass amount = 0 — plaintext amounts must not be stored.
    function record(
        Kind kind,
        bytes32 refId,
        address counterparty,
        uint256 amount,
        Privacy privacy
    ) external {
        _record(msg.sender, kind, refId, counterparty, amount, privacy, false);
    }

    /// @notice Record a two-sided action: an outgoing entry for msg.sender
    ///         and an incoming entry for the counterparty, so both parties
    ///         see the activity under their own address.
    /// @dev MVP trust model: anyone can attribute entries to any address.
    ///      Entries are informational logs only — no value moves here.
    function recordPair(
        Kind kind,
        bytes32 refId,
        address counterparty,
        uint256 amount,
        Privacy privacy
    ) external {
        if (counterparty == address(0) || counterparty == msg.sender) {
            _record(msg.sender, kind, refId, counterparty, amount, privacy, false);
            return;
        }
        _record(msg.sender, kind, refId, counterparty, amount, privacy, false);
        // For the recipient the counterparty field points back to sender.
        _record(counterparty, kind, refId, msg.sender, amount, privacy, true);
    }

    function _record(
        address user,
        Kind kind,
        bytes32 refId,
        address counterparty,
        uint256 amount,
        Privacy privacy,
        bool incoming
    ) internal {
        if (privacy == Privacy.CONFIDENTIAL) {
            amount = 0;
        }
        uint256 id = nextId++;
        Entry storage e = _entries[user][id];
        e.id = id;
        e.user = user;
        e.kind = kind;
        e.refId = refId;
        e.counterparty = counterparty;
        e.amount = amount;
        e.privacy = privacy;
        e.incoming = incoming;
        e.timestamp = block.timestamp;
        activityCount[user] = id + 1;
        emit ActivityRecorded(id, user, kind, refId, counterparty, privacy, e.timestamp);
    }

    /// @notice Create an onchain payment-request record. The requester is
    ///         always msg.sender; amount 0 means "any amount".
    function createRequest(
        bytes32 requestId,
        uint256 amount,
        uint8 tokenKind,
        uint256 expiresAt,
        bytes calldata payload
    ) external {
        require(requests[requestId].requester == address(0), "request exists");
        requests[requestId] = PaymentRequestRecord({
            id: requestId,
            requester: msg.sender,
            payer: address(0),
            amount: amount,
            tokenKind: tokenKind,
            expiresAt: expiresAt,
            status: 1,
            createdAt: block.timestamp,
            payload: payload
        });
        userRequests[msg.sender].push(requestId);
        requestStatus[requestId] = 1;
        requestStatusAt[requestId] = block.timestamp;
        emit RequestCreated(requestId, msg.sender);
        emit RequestStatusChanged(requestId, 1, block.timestamp);
    }

    /// @notice Attach the payer when they open a request link. Idempotent
    ///         per payer; a request can accumulate multiple payers.
    function attachPayer(bytes32 requestId) external {
        PaymentRequestRecord storage r = requests[requestId];
        require(r.requester != address(0), "unknown request");
        if (r.payer == address(0)) {
            r.payer = msg.sender;
            emit PayerAttached(requestId, msg.sender);
        }
        payerRequests[msg.sender].push(requestId);
    }

    /// @notice Update the lifecycle status of a payment request.
    /// @dev MVP trust model: status is informational only — anyone may set
    ///      it. The /pay flow only treats a request as payable after local
    ///      signature + format validation regardless of this status.
    function setRequestStatus(bytes32 requestId, uint8 status) external {
        require(status >= 1 && status <= 3, "invalid status");
        requestStatus[requestId] = status;
        requestStatusAt[requestId] = block.timestamp;
        if (requests[requestId].requester != address(0)) {
            requests[requestId].status = status;
        }
        emit RequestStatusChanged(requestId, status, block.timestamp);
    }

    /// @notice Read a request record by id.
    function getRequest(bytes32 requestId)
        external
        view
        returns (PaymentRequestRecord memory)
    {
        return requests[requestId];
    }

    /// @notice requestIds a user created (requester side), newest last.
    function getUserRequests(address user, uint256 offset, uint256 limit)
        external
        view
        returns (bytes32[] memory)
    {
        bytes32[] storage list = userRequests[user];
        uint256 len = list.length;
        if (offset >= len) return new bytes32[](0);
        uint256 end = offset + limit;
        if (end > len) end = len;
        bytes32[] memory out = new bytes32[](end - offset);
        for (uint256 i = offset; i < end; i++) {
            out[i - offset] = list[i];
        }
        return out;
    }

    /// @notice requestIds a user is paying (payer side).
    function getPayerRequests(address user, uint256 offset, uint256 limit)
        external
        view
        returns (bytes32[] memory)
    {
        bytes32[] storage list = payerRequests[user];
        uint256 len = list.length;
        if (offset >= len) return new bytes32[](0);
        uint256 end = offset + limit;
        if (end > len) end = len;
        bytes32[] memory out = new bytes32[](end - offset);
        for (uint256 i = offset; i < end; i++) {
            out[i - offset] = list[i];
        }
        return out;
    }

    /// @notice Paginated read of a user's own activity, newest first.
    function getActivity(
        address user,
        uint256 offset,
        uint256 limit
    ) external view returns (Entry[] memory out) {
        uint256 total = activityCount[user];
        if (offset >= total) return new Entry[](0);
        uint256 available = total - offset;
        uint256 n = limit < available ? limit : available;
        out = new Entry[](n);
        for (uint256 i = 0; i < n; i++) {
            // newest first: index = total - 1 - offset - i
            out[i] = _entries[user][total - 1 - offset - i];
        }
    }
}
