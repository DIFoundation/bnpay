// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {TestFhevm} from "@fhevm/forge/TestFhevm.sol";
import {ConfidentialSpendingGuard} from "../src/ConfidentialSpendingGuard.sol";
import {euint128, ebool, externalEuint128} from "encrypted-types/EncryptedTypes.sol";

contract ConfidentialSpendingGuardTest is TestFhevm {
    ConfidentialSpendingGuard guard;
    address guardAddress;
    Account alice;
    Account bob;

    uint128 constant LIMIT = 100e6; // 100 USDC at 6 decimals

    function setUp() public override {
        super.setUp();
        guard = new ConfidentialSpendingGuard();
        guardAddress = address(guard);
        alice = makeAccount("alice");
        bob = makeAccount("bob");
    }

    function _setLimit(address who, uint128 limit) internal {
        (externalEuint128 encLimit, bytes memory proof) =
            encryptUint128(limit, guardAddress, who);
        vm.prank(who);
        guard.setSpendingLimit(encLimit, proof);
    }

    function _checkSpend(
        address who,
        uint128 amount
    ) internal returns (uint256 verdictId) {
        (externalEuint128 encAmount, bytes memory proof) =
            encryptUint128(amount, guardAddress, who);
        vm.prank(who);
        verdictId = guard.checkSpend(encAmount, proof);
    }

    function _decryptVerdict(
        uint256 verdictId,
        Account memory account
    ) internal returns (bool allowed) {
        (ebool enc, , , ) = guard.getVerdict(verdictId);
        allowed = decrypt(enc, guardAddress, account.key);
    }

    function test_amountBelowLimitIsAllowed() public {
        _setLimit(alice.addr, LIMIT);
        uint256 verdictId = _checkSpend(alice.addr, 50e6);
        assertTrue(_decryptVerdict(verdictId, alice));
    }

    function test_amountEqualToLimitIsAllowed() public {
        _setLimit(alice.addr, LIMIT);
        uint256 verdictId = _checkSpend(alice.addr, LIMIT);
        assertTrue(_decryptVerdict(verdictId, alice));
    }

    function test_amountAboveLimitIsRejected() public {
        _setLimit(alice.addr, LIMIT);
        uint256 verdictId = _checkSpend(alice.addr, 100e6 + 1);
        assertFalse(_decryptVerdict(verdictId, alice));
    }

    function test_limitsArePerUser() public {
        _setLimit(alice.addr, LIMIT);
        // Bob has no limit set; his check must revert.
        (externalEuint128 encAmount, bytes memory proof) =
            encryptUint128(1, guardAddress, bob.addr);
        vm.prank(bob.addr);
        vm.expectRevert(ConfidentialSpendingGuard.LimitNotSet.selector);
        guard.checkSpend(encAmount, proof);
    }

    function test_unauthorizedCallerCannotConsume() public {
        _setLimit(alice.addr, LIMIT);
        uint256 verdictId = _checkSpend(alice.addr, 1);

        vm.prank(bob.addr);
        vm.expectRevert(ConfidentialSpendingGuard.NotVerdictOwner.selector);
        guard.consumeVerdict(verdictId);
    }

    function test_verdictCannotBeConsumedTwice() public {
        _setLimit(alice.addr, LIMIT);
        uint256 verdictId = _checkSpend(alice.addr, 1);

        vm.prank(alice.addr);
        guard.consumeVerdict(verdictId);

        vm.prank(alice.addr);
        vm.expectRevert(
            ConfidentialSpendingGuard.VerdictAlreadyConsumed.selector
        );
        guard.consumeVerdict(verdictId);
    }

    function test_unknownVerdictReverts() public {
        vm.expectRevert(ConfidentialSpendingGuard.VerdictNotFound.selector);
        guard.getVerdict(999);
    }

    // NOTE: decryption ACL is enforced by the FHEVM host, not contract code.
    // The local forge mock does not reject decryption with a wrong key, so
    // "unauthorized decryption" cannot be asserted here; it must be verified
    // against a live network or the Zama coprocessor. The contract grants
    // access only to the verdict owner via FHE.allow.

    function test_noncesIncreasePerCheck() public {
        _setLimit(alice.addr, LIMIT);
        uint256 first = _checkSpend(alice.addr, 1);
        uint256 second = _checkSpend(alice.addr, 2);

        (, , uint256 nonceA, ) = guard.getVerdict(first);
        (, , uint256 nonceB, ) = guard.getVerdict(second);

        assertEq(nonceB, nonceA + 1);
        assertEq(first, 0);
        assertEq(second, 1);
    }
}
