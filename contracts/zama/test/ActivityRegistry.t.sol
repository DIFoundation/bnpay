// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Test.sol";
import {ActivityRegistry} from "../src/ActivityRegistry.sol";

contract ActivityRegistryTest is Test {
    ActivityRegistry registry;

    address requester = makeAddr("requester");
    address payer = makeAddr("payer");
    address stranger = makeAddr("stranger");

    bytes32 txHash = keccak256("tx-1");

    function setUp() public {
        registry = new ActivityRegistry();
    }

    function test_recordPair_writesBothSides() public {
        vm.prank(requester);
        registry.recordPair(
            ActivityRegistry.Kind.PUBLIC_TRANSFER,
            txHash,
            payer,
            5e6,
            ActivityRegistry.Privacy.PUBLIC
        );
        assertEq(registry.activityCount(requester), 1);
        assertEq(registry.activityCount(payer), 1);
        ActivityRegistry.Entry[] memory entries =
            registry.getActivity(payer, 0, 1);
        assertEq(entries[0].counterparty, requester);
        assertEq(entries[0].amount, 5e6);
        assertTrue(entries[0].incoming);
    }

    function test_activityIsDensePerUser() public {
        // Interleaved writers must not produce empty entries for each other.
        vm.prank(requester);
        registry.record(
            ActivityRegistry.Kind.PUBLIC_TRANSFER,
            txHash,
            payer,
            1e6,
            ActivityRegistry.Privacy.PUBLIC
        );
        vm.prank(stranger);
        registry.record(
            ActivityRegistry.Kind.OTHER,
            txHash,
            requester,
            0,
            ActivityRegistry.Privacy.PUBLIC
        );
        vm.prank(requester);
        registry.record(
            ActivityRegistry.Kind.OTHER,
            keccak256("tx-2"),
            stranger,
            0,
            ActivityRegistry.Privacy.PUBLIC
        );

        assertEq(registry.activityCount(requester), 2);
        ActivityRegistry.Entry[] memory entries =
            registry.getActivity(requester, 0, 10);
        assertEq(entries.length, 2);
        assertEq(entries[0].refId, keccak256("tx-2")); // newest first
        assertEq(entries[1].refId, txHash);
    }

    function test_confidentialAmountStoredAsZero() public {
        vm.prank(requester);
        registry.record(
            ActivityRegistry.Kind.CONFIDENTIAL_TRANSFER,
            txHash,
            payer,
            0,
            ActivityRegistry.Privacy.CONFIDENTIAL
        );
        ActivityRegistry.Entry[] memory entries =
            registry.getActivity(requester, 0, 1);
        assertEq(entries[0].amount, 0);
        assertEq(uint8(entries[0].privacy), 1);
    }

    function test_recordFor_requiresWriter() public {
        vm.prank(stranger);
        vm.expectRevert("not writer");
        registry.recordFor(
            requester,
            ActivityRegistry.Kind.OTHER,
            txHash,
            payer,
            0,
            ActivityRegistry.Privacy.PUBLIC,
            false
        );
    }

    function test_recordFor_writerSetByOwner() public {
        address writer = makeAddr("writer");
        vm.prank(stranger);
        vm.expectRevert("not owner");
        registry.setRequestWriter(writer);

        vm.prank(address(this)); // deployer is owner
        registry.setRequestWriter(writer);
        assertEq(registry.requestWriter(), writer);

        vm.prank(writer);
        registry.recordFor(
            requester,
            ActivityRegistry.Kind.PUBLIC_TRANSFER,
            txHash,
            payer,
            5e6,
            ActivityRegistry.Privacy.PUBLIC,
            true
        );
        ActivityRegistry.Entry[] memory entries =
            registry.getActivity(requester, 0, 1);
        assertEq(entries.length, 1);
        assertTrue(entries[0].incoming);
        assertEq(entries[0].counterparty, payer);
    }

    function test_getActivity_pagination() public {
        vm.startPrank(requester);
        for (uint256 i = 0; i < 5; i++) {
            registry.record(
                ActivityRegistry.Kind.OTHER,
                bytes32(uint256(100 + i)),
                payer,
                0,
                ActivityRegistry.Privacy.PUBLIC
            );
        }
        vm.stopPrank();

        ActivityRegistry.Entry[] memory page =
            registry.getActivity(requester, 1, 2);
        assertEq(page.length, 2);
        assertEq(page[0].refId, bytes32(uint256(103))); // newest first
        assertEq(page[1].refId, bytes32(uint256(102)));
    }
}
