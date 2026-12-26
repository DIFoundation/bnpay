// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title ActivityRegistry — onchain activity log for BNPay.
/// @notice Users record payment-related actions; each user can only read
///         their own entries. Amounts flagged confidential are stored as 0
///         onchain so no plaintext value leaks through the registry.
///         Payment requests live in the separate PaymentRequest contract.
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
    /// @notice Per-user entry count (dense index into _userEntryId).
    mapping(address => uint256) public activityCount;
    mapping(address => mapping(uint256 => Entry)) private _entries;
    /// @notice user => dense index => global entry id.
    mapping(address => mapping(uint256 => uint256)) private _userEntryId;

    /// @notice Contract owner — can designate the trusted request writer.
    address public owner;
    /// @notice Trusted contract allowed to write entries on behalf of users
    ///         (the PaymentRequest contract). Zero disables recordFor.
    address public requestWriter;

    event RequestWriterUpdated(address indexed writer);

    constructor() {
        owner = msg.sender;
    }

    /// @notice Designate which contract may call recordFor. Owner only.
    function setRequestWriter(address writer) external {
        require(msg.sender == owner, "not owner");
        requestWriter = writer;
        emit RequestWriterUpdated(writer);
    }

    /// @notice Write an entry for `user` on behalf of the trusted request
    ///         writer — used so PaymentRequest can log activity for both
    ///         parties inside the same transaction (no extra signatures).
    function recordFor(
        address user,
        Kind kind,
        bytes32 refId,
        address counterparty,
        uint256 amount,
        Privacy privacy,
        bool incoming
    ) external {
        require(msg.sender == requestWriter, "not writer");
        _record(user, kind, refId, counterparty, amount, privacy, incoming);
    }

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
        uint256 seq = activityCount[user];
        _userEntryId[user][seq] = id;
        activityCount[user] = seq + 1;
        emit ActivityRecorded(id, user, kind, refId, counterparty, privacy, e.timestamp);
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
            // newest first: dense index = total - 1 - offset - i
            out[i] = _entries[user][_userEntryId[user][total - 1 - offset - i]];
        }
    }
}
