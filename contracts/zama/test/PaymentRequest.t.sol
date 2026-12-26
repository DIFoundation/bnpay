// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Test.sol";
import {PaymentRequest} from "../src/PaymentRequest.sol";
import {ActivityRegistry} from "../src/ActivityRegistry.sol";

contract MockERC20 {
    string public name = "Mock";
    string public symbol = "MCK";
    uint8 public decimals = 6;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(allowance[from][msg.sender] >= amount, "allowance");
        require(balanceOf[from] >= amount, "balance");
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract PaymentRequestTest is Test {
    PaymentRequest requests;
    ActivityRegistry registry;
    MockERC20 token;

    address requester = makeAddr("requester");
    address payer = makeAddr("payer");
    address stranger = makeAddr("stranger");

    bytes32 requestId = keccak256("req-1");
    bytes32 txHash = keccak256("tx-1");
    bytes32 publicId = keccak256("req-public");

    function setUp() public {
        registry = new ActivityRegistry();
        requests = new PaymentRequest(address(registry));
        registry.setRequestWriter(address(requests)); // test contract is owner
        token = new MockERC20();
    }

    function _create() internal {
        vm.prank(requester);
        requests.createRequest(
            requestId,
            100e6,
            PaymentRequest.TokenKind.CONFIDENTIAL,
            block.timestamp + 1 days,
            hex"01"
        );
    }

    function _createPublic(uint256 amount) internal {
        vm.prank(requester);
        requests.createRequest(
            publicId,
            amount,
            PaymentRequest.TokenKind.PUBLIC,
            block.timestamp + 1 days,
            hex"02"
        );
    }

    function test_createRequest_setsPending() public {
        _create();
        PaymentRequest.RequestRecord memory r = requests.getRequest(requestId);
        assertEq(r.id, requestId);
        assertEq(r.requester, requester);
        assertEq(r.payer, address(0));
        assertEq(r.amount, 100e6);
        assertEq(uint8(r.tokenKind), 1);
        assertEq(uint8(r.status), 1);
        assertEq(r.createdAt, block.timestamp);
        assertEq(r.payload, hex"01");
        assertEq(r.paidBy, address(0));
        assertEq(r.paidTx, bytes32(0));
        assertEq(requests.requestStatus(requestId), 1);
        assertEq(requests.getUserRequests(requester, 0, 10).length, 1);
    }

    function test_createRequest_writesActivityEntry() public {
        _create();
        assertEq(registry.activityCount(requester), 1);
        ActivityRegistry.Entry[] memory entries = registry.getActivity(requester, 0, 1);
        assertEq(entries[0].refId, requestId);
        assertEq(uint8(entries[0].kind), 4); // OTHER
        assertEq(entries[0].amount, 0); // confidential amount hidden
        assertEq(uint8(entries[0].privacy), 1);
    }

    function test_createRequest_revertsOnDuplicate() public {
        _create();
        vm.prank(requester);
        vm.expectRevert("request exists");
        requests.createRequest(requestId, 1, PaymentRequest.TokenKind.PUBLIC, block.timestamp, "");
    }

    function test_attachPayer_listsPayer() public {
        _create();
        vm.prank(payer);
        requests.attachPayer(requestId);
        PaymentRequest.RequestRecord memory r = requests.getRequest(requestId);
        assertEq(r.payer, payer);
        assertEq(requests.getPayerRequests(payer, 0, 10).length, 1);
    }

    function test_attachPayer_revertsUnknown() public {
        vm.prank(payer);
        vm.expectRevert("unknown request");
        requests.attachPayer(requestId);
    }

    function test_attachPayer_idempotentPerPayer() public {
        _create();
        vm.startPrank(payer);
        requests.attachPayer(requestId);
        requests.attachPayer(requestId);
        vm.stopPrank();
        assertEq(requests.getPayerRequests(payer, 0, 10).length, 1);
    }

    function test_markPaid_byRequester() public {
        _create();
        vm.prank(requester);
        requests.markPaid(requestId, bytes32(0)); // requester may omit tx hash
        PaymentRequest.RequestRecord memory r = requests.getRequest(requestId);
        assertEq(uint8(r.status), 2);
        assertEq(r.paidBy, requester);
        assertEq(requests.requestStatus(requestId), 2);
    }

    function test_markPaid_byRequesterWithTxHash() public {
        _create();
        vm.prank(requester);
        requests.markPaid(requestId, txHash);
        assertEq(requests.getRequest(requestId).paidTx, txHash);
    }

    function test_markPaid_byAttachedPayerRequiresTxHash() public {
        _create();
        vm.prank(payer);
        requests.attachPayer(requestId);
        vm.prank(payer);
        vm.expectRevert("payment tx required");
        requests.markPaid(requestId, bytes32(0));

        vm.prank(payer);
        requests.markPaid(requestId, txHash);
        PaymentRequest.RequestRecord memory r = requests.getRequest(requestId);
        assertEq(uint8(r.status), 2);
        assertEq(r.paidBy, payer);
        assertEq(r.paidTx, txHash);
    }

    function test_markPaid_bySecondAttachedPayer() public {
        _create();
        vm.prank(payer);
        requests.attachPayer(requestId);
        address payer2 = makeAddr("payer2");
        vm.prank(payer2);
        requests.attachPayer(requestId);
        vm.prank(payer2);
        requests.markPaid(requestId, keccak256("tx-2"));
        assertEq(requests.getRequest(requestId).paidBy, payer2);
    }

    function test_markPaid_revertsForStranger() public {
        _create();
        vm.prank(stranger);
        vm.expectRevert("not a party");
        requests.markPaid(requestId, txHash);
    }

    function test_markPaid_revertsWhenNotPending() public {
        _create();
        vm.prank(requester);
        requests.markPaid(requestId, txHash);
        vm.prank(requester);
        vm.expectRevert("not pending");
        requests.markPaid(requestId, keccak256("tx-2"));
    }

    function test_markPaid_writesBothActivityEntries() public {
        _create();
        vm.prank(payer);
        requests.attachPayer(requestId);
        vm.prank(payer);
        requests.markPaid(requestId, txHash);
        assertEq(registry.activityCount(payer), 1);
        assertEq(registry.activityCount(requester), 2); // create + paid
        ActivityRegistry.Entry[] memory entries = registry.getActivity(requester, 0, 1);
        assertEq(uint8(entries[0].kind), 1); // CONFIDENTIAL_TRANSFER
        assertTrue(entries[0].incoming);
        assertEq(entries[0].amount, 0);
    }

    function test_payPublic_movesTokensAndMarksPaid() public {
        _createPublic(50e6);
        token.mint(payer, 100e6);
        vm.prank(payer);
        token.approve(address(requests), 50e6);
        vm.prank(payer);
        requests.payPublic(publicId, address(token), 50e6);

        PaymentRequest.RequestRecord memory r = requests.getRequest(publicId);
        assertEq(uint8(r.status), 2);
        assertEq(r.paidBy, payer);
        assertEq(r.paidTx, bytes32(0)); // this tx IS the payment
        assertEq(token.balanceOf(requester), 50e6);
        assertEq(token.balanceOf(payer), 50e6);
        assertEq(requests.getPayerRequests(payer, 0, 10).length, 1);
        // activity: payer outgoing + requester incoming, both PUBLIC_TRANSFER
        assertEq(registry.activityCount(payer), 1);
        ActivityRegistry.Entry[] memory payerEntries = registry.getActivity(payer, 0, 10);
        assertEq(payerEntries.length, 1);
        assertEq(uint8(payerEntries[0].kind), 0);
        assertEq(payerEntries[0].amount, 50e6);
        assertFalse(payerEntries[0].incoming);
    }

    function test_payPublic_anyAmountUsesProvided() public {
        _createPublic(0);
        token.mint(payer, 10e6);
        vm.prank(payer);
        token.approve(address(requests), 10e6);
        vm.prank(payer);
        requests.payPublic(publicId, address(token), 10e6);
        assertEq(token.balanceOf(requester), 10e6);
    }

    function test_payPublic_revertsOnAmountMismatch() public {
        _createPublic(50e6);
        token.mint(payer, 100e6);
        vm.prank(payer);
        token.approve(address(requests), 100e6);
        vm.prank(payer);
        vm.expectRevert("amount mismatch");
        requests.payPublic(publicId, address(token), 10e6);
    }

    function test_payPublic_revertsOnConfidential() public {
        _create();
        vm.prank(payer);
        vm.expectRevert("not public");
        requests.payPublic(requestId, address(token), 1);
    }

    function test_payPublic_revertsWhenExpired() public {
        vm.prank(requester);
        requests.createRequest(
            publicId, 1e6, PaymentRequest.TokenKind.PUBLIC, block.timestamp - 1, ""
        );
        token.mint(payer, 1e6);
        vm.prank(payer);
        token.approve(address(requests), 1e6);
        vm.prank(payer);
        vm.expectRevert("expired");
        requests.payPublic(publicId, address(token), 1e6);
    }

    function test_payPublic_revertsWithoutAllowance() public {
        _createPublic(50e6);
        token.mint(payer, 50e6);
        vm.prank(payer);
        vm.expectRevert();
        requests.payPublic(publicId, address(token), 50e6);
    }

    function test_paidRequestIsInactive() public {
        _createPublic(50e6);
        token.mint(payer, 100e6);
        vm.startPrank(payer);
        token.approve(address(requests), 100e6);
        requests.payPublic(publicId, address(token), 50e6);
        vm.expectRevert("not pending");
        requests.payPublic(publicId, address(token), 50e6);
        vm.stopPrank();
        vm.prank(requester);
        vm.expectRevert("not pending");
        requests.setRequestStatus(publicId, 3);
    }

    function test_cancel_onlyByRequesterWhilePending() public {
        _create();
        vm.prank(stranger);
        vm.expectRevert("not requester");
        requests.setRequestStatus(requestId, 3);

        vm.prank(requester);
        requests.setRequestStatus(requestId, 3);
        PaymentRequest.RequestRecord memory r = requests.getRequest(requestId);
        assertEq(uint8(r.status), 3);
        assertEq(requests.requestStatus(requestId), 3);
    }

    function test_setRequestStatus_rejectsPaid() public {
        _create();
        vm.prank(requester);
        vm.expectRevert("use markPaid");
        requests.setRequestStatus(requestId, 2);
    }

    function test_cancelRevertsAfterPaid() public {
        _create();
        vm.prank(requester);
        requests.markPaid(requestId, txHash);
        vm.prank(requester);
        vm.expectRevert("not pending");
        requests.setRequestStatus(requestId, 3);
    }

    function test_getUserRequests_pagination() public {
        bytes32[3] memory ids = [keccak256("a"), keccak256("b"), keccak256("c")];
        vm.startPrank(requester);
        for (uint256 i = 0; i < 3; i++) {
            requests.createRequest(
                ids[i], 0, PaymentRequest.TokenKind.PUBLIC, block.timestamp, ""
            );
        }
        vm.stopPrank();

        bytes32[] memory page = requests.getUserRequests(requester, 1, 1);
        assertEq(page.length, 1);
        assertEq(page[0], ids[1]);
    }
}
