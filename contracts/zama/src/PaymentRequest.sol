// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title PaymentRequest — onchain payment-request lifecycle for BNPay.
/// @notice Stores the full signed request payload plus requester/payer
///         roles so both sides can see the request without local storage.
///
///         Public requests are paid atomically via payPublic(): the USDC
///         transfer and the paid status happen in ONE transaction, so the
///         payer signs once and the link goes inactive immediately.
///
///         Confidential requests settle through the Zama/Anoma flow off
///         this contract; markPaid() lets the requester confirm receipt
///         (or an attached payer claim it with a payment tx hash). Paid
///         status is therefore always tied to a real payment or an
///         explicit onchain confirmation — nobody can mark paid silently.
///
///         Activity entries for both parties are written to the linked
///         ActivityRegistry inside the same transaction via recordFor(),
///         so the app never needs extra logging transactions.
interface IActivityRegistry {
    function recordFor(
        address user,
        uint8 kind,
        bytes32 refId,
        address counterparty,
        uint256 amount,
        uint8 privacy,
        bool incoming
    ) external;
}

contract PaymentRequest {
    enum RequestStatus {
        NONE,
        PENDING,
        PAID,
        CANCELLED
    }

    enum TokenKind {
        PUBLIC,
        CONFIDENTIAL
    }

    // ActivityRegistry Kind/Privacy values (kept as uint8 to avoid a
    // cross-contract enum dependency; order must match ActivityRegistry).
    uint8 private constant KIND_PUBLIC_TRANSFER = 0;
    uint8 private constant KIND_CONFIDENTIAL_TRANSFER = 1;
    uint8 private constant KIND_OTHER = 4;
    uint8 private constant PRIVACY_PUBLIC = 0;
    uint8 private constant PRIVACY_CONFIDENTIAL = 1;

    /// @notice Full payment-request record.
    struct RequestRecord {
        bytes32 id;          // keccak256 of the request's requestId string
        address requester;   // who created the request (msg.sender)
        address payer;       // first payer seen (address(0) until attached)
        uint256 amount;      // smallest units; 0 = any amount
        TokenKind tokenKind; // PUBLIC or CONFIDENTIAL
        uint256 expiresAt;
        RequestStatus status;
        uint256 createdAt;
        bytes payload;       // base64url-encoded signed payment request
        address paidBy;      // who marked the request paid
        bytes32 paidTx;      // payment tx hash claimed (0 for atomic payPublic)
    }

    /// @notice requestId (bytes32) -> lifecycle status mirror for cheap reads.
    mapping(bytes32 => uint8) public requestStatus;
    mapping(bytes32 => uint256) public requestStatusAt;

    mapping(bytes32 => RequestRecord) public requests;
    /// @notice requestIds created by each user (requester side).
    mapping(address => bytes32[]) public userRequests;
    /// @notice requestIds each user is paying (payer side).
    mapping(address => bytes32[]) public payerRequests;
    /// @notice requestId -> payer -> attached flag (multiple payers allowed).
    mapping(bytes32 => mapping(address => bool)) public payerAttached;

    /// @notice Linked ActivityRegistry — activity entries are written for
    ///         both parties inside payPublic/markPaid/createRequest.
    IActivityRegistry public immutable activityRegistry;

    event RequestCreated(bytes32 indexed requestId, address indexed requester);
    event PayerAttached(bytes32 indexed requestId, address indexed payer);
    event RequestStatusChanged(bytes32 indexed requestId, uint8 status, uint256 timestamp);
    event RequestPaid(bytes32 indexed requestId, address indexed paidBy, bytes32 paidTx);

    constructor(address _activityRegistry) {
        activityRegistry = IActivityRegistry(_activityRegistry);
    }

    /// @notice Create a payment-request record. The requester is always
    ///         msg.sender; amount 0 means "any amount".
    function createRequest(
        bytes32 requestId,
        uint256 amount,
        TokenKind tokenKind,
        uint256 expiresAt,
        bytes calldata payload
    ) external {
        require(requests[requestId].requester == address(0), "request exists");
        requests[requestId] = RequestRecord({
            id: requestId,
            requester: msg.sender,
            payer: address(0),
            amount: amount,
            tokenKind: tokenKind,
            expiresAt: expiresAt,
            status: RequestStatus.PENDING,
            createdAt: block.timestamp,
            payload: payload,
            paidBy: address(0),
            paidTx: bytes32(0)
        });
        userRequests[msg.sender].push(requestId);
        requestStatus[requestId] = uint8(RequestStatus.PENDING);
        requestStatusAt[requestId] = block.timestamp;
        emit RequestCreated(requestId, msg.sender);
        emit RequestStatusChanged(requestId, uint8(RequestStatus.PENDING), block.timestamp);

        // Link into the activity log (requester side, amount hidden for
        // confidential requests by the registry's privacy flag).
        activityRegistry.recordFor(
            msg.sender,
            KIND_OTHER,
            requestId,
            address(0),
            amount,
            tokenKind == TokenKind.CONFIDENTIAL ? PRIVACY_CONFIDENTIAL : PRIVACY_PUBLIC,
            false
        );
    }

    /// @notice Attach the payer when they open a request link. Idempotent
    ///         per payer; a request can accumulate multiple payers.
    function attachPayer(bytes32 requestId) external {
        require(requests[requestId].requester != address(0), "unknown request");
        _attach(requestId, msg.sender);
    }

    /// @notice Cancel a payment request. Only the requester may cancel,
    ///         and only while the request is still pending.
    function setRequestStatus(bytes32 requestId, uint8 status) external {
        RequestRecord storage r = requests[requestId];
        require(r.requester != address(0), "unknown request");
        require(msg.sender == r.requester, "not requester");
        require(status == uint8(RequestStatus.CANCELLED), "use markPaid");
        require(r.status == RequestStatus.PENDING, "not pending");
        r.status = RequestStatus.CANCELLED;
        requestStatus[requestId] = status;
        requestStatusAt[requestId] = block.timestamp;
        emit RequestStatusChanged(requestId, status, block.timestamp);
    }

    /// @notice Pay a PUBLIC request atomically: pulls `amount` of `token`
    ///         from the payer via transferFrom (requires prior approve)
    ///         straight to the requester and marks the request PAID in the
    ///         same transaction. One signature, link goes inactive.
    /// @dev paidTx is left zero — this transaction IS the payment and is
    ///      verifiable on the block explorer.
    function payPublic(bytes32 requestId, address token, uint256 amount) external {
        RequestRecord storage r = requests[requestId];
        require(r.requester != address(0), "unknown request");
        require(r.status == RequestStatus.PENDING, "not pending");
        require(r.tokenKind == TokenKind.PUBLIC, "not public");
        require(block.timestamp <= r.expiresAt, "expired");

        uint256 payAmount = r.amount == 0 ? amount : r.amount;
        require(payAmount > 0, "amount required");
        require(r.amount == 0 || amount == r.amount, "amount mismatch");

        (bool ok, bytes memory data) = token.call(
            abi.encodeWithSelector(
                0x23b872dd, // transferFrom(address,address,uint256)
                msg.sender,
                r.requester,
                payAmount
            )
        );
        require(
            ok && (data.length == 0 || abi.decode(data, (bool))),
            "transfer failed"
        );

        _attach(requestId, msg.sender);
        _complete(requestId, msg.sender, bytes32(0), payAmount);
    }

    /// @notice Confirm a request as paid.
    /// @dev Two callers allowed:
    ///      - the requester, always (they verify receipt offchain — e.g.
    ///        a confidential transfer landing — and may pass the payer's
    ///        tx hash or zero if unknown);
    ///      - an attached payer, only with a nonzero paymentTx hash so the
    ///        claim stays verifiable on the block explorer.
    ///      Once PAID the link is inactive: payPublic/markPaid revert.
    function markPaid(bytes32 requestId, bytes32 paymentTx) external {
        RequestRecord storage r = requests[requestId];
        require(r.requester != address(0), "unknown request");
        require(r.status == RequestStatus.PENDING, "not pending");
        bool isRequester = msg.sender == r.requester;
        require(isRequester || payerAttached[requestId][msg.sender], "not a party");
        require(isRequester || paymentTx != bytes32(0), "payment tx required");
        _complete(requestId, msg.sender, paymentTx, r.amount);
    }

    /// @notice Read a request record by id.
    function getRequest(bytes32 requestId)
        external
        view
        returns (RequestRecord memory)
    {
        return requests[requestId];
    }

    /// @notice requestIds a user created (requester side), oldest first.
    function getUserRequests(address user, uint256 offset, uint256 limit)
        external
        view
        returns (bytes32[] memory)
    {
        return _slice(userRequests[user], offset, limit);
    }

    /// @notice requestIds a user is paying (payer side).
    function getPayerRequests(address user, uint256 offset, uint256 limit)
        external
        view
        returns (bytes32[] memory)
    {
        return _slice(payerRequests[user], offset, limit);
    }

    function _attach(bytes32 requestId, address payer) internal {
        RequestRecord storage r = requests[requestId];
        if (r.payer == address(0)) {
            r.payer = payer;
            emit PayerAttached(requestId, payer);
        }
        if (!payerAttached[requestId][payer]) {
            payerAttached[requestId][payer] = true;
            payerRequests[payer].push(requestId);
        }
    }

    /// @notice Shared paid-transition: updates state, emits events and
    ///         writes activity entries for payer + requester.
    function _complete(
        bytes32 requestId,
        address paidBy,
        bytes32 paidTx,
        uint256 amount
    ) internal {
        RequestRecord storage r = requests[requestId];
        r.status = RequestStatus.PAID;
        r.paidBy = paidBy;
        r.paidTx = paidTx;
        requestStatus[requestId] = uint8(RequestStatus.PAID);
        requestStatusAt[requestId] = block.timestamp;
        emit RequestStatusChanged(requestId, uint8(RequestStatus.PAID), block.timestamp);
        emit RequestPaid(requestId, paidBy, paidTx);

        bool confidential = r.tokenKind == TokenKind.CONFIDENTIAL;
        uint8 kind = confidential ? KIND_CONFIDENTIAL_TRANSFER : KIND_PUBLIC_TRANSFER;
        uint8 privacy = confidential ? PRIVACY_CONFIDENTIAL : PRIVACY_PUBLIC;
        uint256 recorded = confidential ? 0 : amount;

        // Payer side (skipped when the requester self-confirms).
        if (paidBy != r.requester) {
            activityRegistry.recordFor(
                paidBy, kind, requestId, r.requester, recorded, privacy, false
            );
        }
        // Requester side — always an incoming entry; counterparty is the
        // payer when known (zero for a self-confirmed confidential payment
        // where the payer never attached onchain).
        activityRegistry.recordFor(
            r.requester,
            kind,
            requestId,
            paidBy == r.requester ? r.payer : paidBy,
            recorded,
            privacy,
            true
        );
    }

    function _slice(bytes32[] storage list, uint256 offset, uint256 limit)
        internal
        view
        returns (bytes32[] memory out)
    {
        uint256 len = list.length;
        if (offset >= len) return new bytes32[](0);
        uint256 end = offset + limit;
        if (end > len) end = len;
        out = new bytes32[](end - offset);
        for (uint256 i = offset; i < end; i++) {
            out[i - offset] = list[i];
        }
    }
}
