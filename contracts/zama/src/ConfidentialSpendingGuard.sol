// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, euint128, ebool, externalEuint128} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaMultiChainConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Confidential spending guard
/// @notice Stores an encrypted per-user spending limit and evaluates
/// encrypted payment amounts against it homomorphically. Produces an
/// encrypted verdict that only the requesting user (and the contract) may
/// decrypt, plus an onchain consumption record to prevent replay.
///
/// @dev FHE cannot branch on encrypted values, so the verdict cannot gate a
/// `require` directly. `consumeVerdict` records onchain that a verdict was
/// used exactly once; binding the verdict to actual settlement is handled
/// by the application settlement path (see docs/DECISIONS.md, B004).
contract ConfidentialSpendingGuard is ZamaMultiChainConfig {
    struct Verdict {
        ebool allowed;
        address owner;
        uint256 nonce;
        bool consumed;
    }

    /// @notice Emitted when a spending verdict is recorded. Contains no
    /// plaintext amount, limit or verdict — only public metadata.
    event VerdictRecorded(
        uint256 indexed verdictId,
        address indexed owner,
        uint256 nonce
    );

    event VerdictConsumed(uint256 indexed verdictId, address indexed owner);

    error LimitNotSet();
    error NotVerdictOwner();
    error VerdictAlreadyConsumed();
    error VerdictNotFound();

    mapping(address => euint128) private _limits;
    mapping(uint256 => Verdict) private _verdicts;
    mapping(address => uint256) private _nonces;

    uint256 public verdictCount;

    /// @notice Stores the caller's encrypted spending limit.
    /// @param limit encrypted limit value
    /// @param proof input proof for the encrypted value
    function setSpendingLimit(
        externalEuint128 limit,
        bytes calldata proof
    ) external {
        euint128 encryptedLimit = FHE.fromExternal(limit, proof);
        _limits[msg.sender] = encryptedLimit;

        FHE.allowThis(encryptedLimit);
        FHE.allow(encryptedLimit, msg.sender);
    }

    /// @notice Returns the caller's encrypted spending limit handle.
    /// @dev Returns bytes32(0) when no limit was set; decryption will fail.
    function getSpendingLimit() external view returns (euint128) {
        return _limits[msg.sender];
    }

    /// @notice Evaluates `amount <= limit` homomorphically and records the
    /// encrypted verdict. The plaintext inputs and result never leave FHE.
    /// @param amount encrypted proposed payment amount
    /// @param proof input proof for the encrypted value
    /// @return verdictId public identifier for the recorded verdict
    function checkSpend(
        externalEuint128 amount,
        bytes calldata proof
    ) external returns (uint256 verdictId) {
        euint128 limit = _limits[msg.sender];
        if (FHE.isInitialized(limit) == false) {
            revert LimitNotSet();
        }

        euint128 encryptedAmount = FHE.fromExternal(amount, proof);
        ebool allowed = FHE.le(encryptedAmount, limit);

        verdictId = verdictCount;
        verdictCount += 1;

        _nonces[msg.sender] += 1;
        _verdicts[verdictId] = Verdict({
            allowed: allowed,
            owner: msg.sender,
            nonce: _nonces[msg.sender],
            consumed: false
        });

        FHE.allowThis(allowed);
        FHE.allow(allowed, msg.sender);

        emit VerdictRecorded(verdictId, msg.sender, _nonces[msg.sender]);
    }

    /// @notice Returns a recorded verdict's encrypted result and metadata.
    /// @param verdictId verdict identifier returned by `checkSpend`
    function getVerdict(
        uint256 verdictId
    )
        external
        view
        returns (ebool allowed, address owner, uint256 nonce, bool consumed)
    {
        Verdict storage v = _verdicts[verdictId];
        if (v.owner == address(0)) {
            revert VerdictNotFound();
        }
        return (v.allowed, v.owner, v.nonce, v.consumed);
    }

    /// @notice Marks a verdict as consumed so it cannot authorize settlement
    /// twice. Only the verdict owner may consume it. Returns the encrypted
    /// verdict for the owner to use in the settlement path.
    /// @param verdictId verdict identifier returned by `checkSpend`
    function consumeVerdict(uint256 verdictId) external returns (ebool) {
        Verdict storage v = _verdicts[verdictId];
        if (v.owner == address(0)) {
            revert VerdictNotFound();
        }
        if (v.owner != msg.sender) {
            revert NotVerdictOwner();
        }
        if (v.consumed) {
            revert VerdictAlreadyConsumed();
        }

        v.consumed = true;
        emit VerdictConsumed(verdictId, msg.sender);

        return v.allowed;
    }
}
