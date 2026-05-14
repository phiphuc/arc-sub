// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ArcSub.sol";
import "../src/MockUSDC.sol";

contract ArcSubTest is Test {
    ArcSub public arcSub;
    MockUSDC public usdc;

    address merchant = address(0x1111);
    address user1 = address(0x2222);
    address user2 = address(0x3333);
    address stranger = address(0x4444);

    uint256 constant PRICE = 10e6; // 10 USDC
    uint256 constant INTERVAL = 60; // 60 seconds for test
    uint256 constant MIN_INTERVAL = 60;

    function setUp() public {
        usdc = new MockUSDC();
        arcSub = new ArcSub(MIN_INTERVAL);

        // Give users USDC
        usdc.mint(user1, 1000e6);
        usdc.mint(user2, 1000e6);

        // Users approve ArcSub
        vm.prank(user1);
        usdc.approve(address(arcSub), type(uint256).max);

        vm.prank(user2);
        usdc.approve(address(arcSub), type(uint256).max);
    }

    // ─── CREATE PLAN ──────────────────────────────────────────

    function testCreatePlan() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Pro API Plan", address(usdc), PRICE, INTERVAL);

        assertEq(planId, 0);
        (
            uint256 id,
            address planMerchant,
            address token,
            uint256 price,
            uint256 interval,
            string memory planName,
            bool active
        ) = arcSub.plans(planId);

        assertEq(id, 0);
        assertEq(planMerchant, merchant);
        assertEq(token, address(usdc));
        assertEq(price, PRICE);
        assertEq(interval, INTERVAL);
        assertEq(planName, "Pro API Plan");
        assertTrue(active);

        // merchantPlans
        uint256[] memory mPlans = arcSub.getMerchantPlans(merchant);
        assertEq(mPlans.length, 1);
        assertEq(mPlans[0], 0);
    }

    function testCreatePlanIdIncrements() public {
        vm.startPrank(merchant);
        uint256 id0 = arcSub.createPlan("Plan A", address(usdc), PRICE, INTERVAL);
        uint256 id1 = arcSub.createPlan("Plan B", address(usdc), PRICE * 2, INTERVAL);
        vm.stopPrank();

        assertEq(id0, 0);
        assertEq(id1, 1);
        assertEq(arcSub.getPlanCount(), 2);
    }

    function testCreatePlanInvalidPrice() public {
        vm.prank(merchant);
        vm.expectRevert("INVALID_PRICE");
        arcSub.createPlan("Bad Plan", address(usdc), 0, INTERVAL);
    }

    function testCreatePlanInvalidInterval() public {
        vm.prank(merchant);
        vm.expectRevert("INTERVAL_TOO_SHORT");
        arcSub.createPlan("Bad Plan", address(usdc), PRICE, 30); // 30 < 60
    }

    function testCreatePlanInvalidToken() public {
        vm.prank(merchant);
        vm.expectRevert("INVALID_TOKEN");
        arcSub.createPlan("Bad Plan", address(0), PRICE, INTERVAL);
    }

    function testCreatePlanEmptyName() public {
        vm.prank(merchant);
        vm.expectRevert("EMPTY_NAME");
        arcSub.createPlan("", address(usdc), PRICE, INTERVAL);
    }

    // ─── SUBSCRIBE ────────────────────────────────────────────

    function testSubscribeSuccess() public {
        // Create plan
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Pro Plan", address(usdc), PRICE, INTERVAL);

        uint256 merchantBalBefore = usdc.balanceOf(merchant);
        uint256 userBalBefore = usdc.balanceOf(user1);

        // Subscribe
        vm.prank(user1);
        arcSub.subscribe(planId);

        // Check balances (initial charge)
        assertEq(usdc.balanceOf(merchant), merchantBalBefore + PRICE);
        assertEq(usdc.balanceOf(user1), userBalBefore - PRICE);

        // Check subscription
        (
            uint256 subPlanId,
            address subscriber,
            uint256 nextPaymentAt,
            bool active,
            uint256 totalPaid,
            uint256 paymentCount
        ) = arcSub.subscriptions(planId, user1);

        assertEq(subPlanId, planId);
        assertEq(subscriber, user1);
        assertEq(nextPaymentAt, block.timestamp + INTERVAL);
        assertTrue(active);
        assertEq(totalPaid, PRICE);
        assertEq(paymentCount, 1);

        // Check arrays
        uint256[] memory userPlans = arcSub.getUserSubscribedPlans(user1);
        assertEq(userPlans.length, 1);
        assertEq(userPlans[0], planId);

        address[] memory subscribers = arcSub.getPlanSubscribers(planId);
        assertEq(subscribers.length, 1);
        assertEq(subscribers[0], user1);
    }

    function testSubscribePlanNotFound() public {
        vm.prank(user1);
        vm.expectRevert("PLAN_NOT_FOUND");
        arcSub.subscribe(999);
    }

    function testSubscribePlanInactive() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(merchant);
        arcSub.deactivatePlan(planId);

        vm.prank(user1);
        vm.expectRevert("PLAN_INACTIVE");
        arcSub.subscribe(planId);
    }

    function testSubscribeMerchantCannotSubscribeOwn() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        usdc.mint(merchant, 1000e6);
        vm.prank(merchant);
        usdc.approve(address(arcSub), type(uint256).max);

        vm.prank(merchant);
        vm.expectRevert("MERCHANT_CANNOT_SUBSCRIBE");
        arcSub.subscribe(planId);
    }

    function testSubscribeAlreadySubscribed() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        vm.prank(user1);
        vm.expectRevert("ALREADY_SUBSCRIBED");
        arcSub.subscribe(planId);
    }

    function testSubscribeInsufficientBalance() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Expensive", address(usdc), 5000e6, INTERVAL);

        vm.prank(user1);
        vm.expectRevert("INSUFFICIENT_BALANCE");
        arcSub.subscribe(planId);
    }

    function testSubscribeInsufficientAllowance() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        // Reset allowance to 0
        vm.prank(user1);
        usdc.approve(address(arcSub), 0);

        vm.prank(user1);
        vm.expectRevert("INSUFFICIENT_ALLOWANCE");
        arcSub.subscribe(planId);
    }

    // ─── CANCEL ───────────────────────────────────────────────

    function testCancelSuccess() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        vm.prank(user1);
        arcSub.cancel(planId);

        (, , , bool active, , ) = arcSub.subscriptions(planId, user1);
        assertFalse(active);
    }

    function testCancelNotSubscriber() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(stranger);
        vm.expectRevert("NOT_ACTIVE");
        arcSub.cancel(planId);
    }

    function testCancelAlreadyCancelled() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        vm.prank(user1);
        arcSub.cancel(planId);

        vm.prank(user1);
        vm.expectRevert("NOT_ACTIVE");
        arcSub.cancel(planId);
    }

    // ─── CHARGE ───────────────────────────────────────────────

    function testChargeSuccess() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        uint256 merchantBalBefore = usdc.balanceOf(merchant);
        uint256 userBalBefore = usdc.balanceOf(user1);

        // Warp past due time
        vm.warp(block.timestamp + INTERVAL);

        vm.prank(merchant);
        arcSub.charge(user1, planId);

        // Check balances
        assertEq(usdc.balanceOf(merchant), merchantBalBefore + PRICE);
        assertEq(usdc.balanceOf(user1), userBalBefore - PRICE);

        // Check subscription updated
        (, , uint256 nextPaymentAt, , uint256 totalPaid, uint256 paymentCount) =
            arcSub.subscriptions(planId, user1);

        assertEq(nextPaymentAt, block.timestamp + INTERVAL);
        assertEq(totalPaid, PRICE * 2); // initial + 1 charge
        assertEq(paymentCount, 2);
    }

    function testChargeNotMerchant() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        vm.warp(block.timestamp + INTERVAL);

        vm.prank(stranger);
        vm.expectRevert("NOT_MERCHANT");
        arcSub.charge(user1, planId);
    }

    function testChargeNotDue() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        // Don't warp — still not due
        vm.prank(merchant);
        vm.expectRevert("NOT_DUE");
        arcSub.charge(user1, planId);
    }

    function testChargeInactiveSubscription() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(user1);
        arcSub.subscribe(planId);

        vm.prank(user1);
        arcSub.cancel(planId);

        vm.warp(block.timestamp + INTERVAL);

        vm.prank(merchant);
        vm.expectRevert("SUBSCRIPTION_INACTIVE");
        arcSub.charge(user1, planId);
    }

    // ─── DEACTIVATE PLAN ──────────────────────────────────────

    function testDeactivatePlan() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(merchant);
        arcSub.deactivatePlan(planId);

        (, , , , , , bool active) = arcSub.plans(planId);
        assertFalse(active);

        // New subscriptions should fail
        vm.prank(user1);
        vm.expectRevert("PLAN_INACTIVE");
        arcSub.subscribe(planId);
    }

    function testDeactivateNotMerchant() public {
        vm.prank(merchant);
        uint256 planId = arcSub.createPlan("Plan", address(usdc), PRICE, INTERVAL);

        vm.prank(stranger);
        vm.expectRevert("NOT_MERCHANT");
        arcSub.deactivatePlan(planId);
    }

    // ─── VIEW HELPERS ─────────────────────────────────────────

    function testViewHelpers() public {
        // Merchant creates 2 plans
        vm.startPrank(merchant);
        uint256 p0 = arcSub.createPlan("Plan A", address(usdc), PRICE, INTERVAL);
        uint256 p1 = arcSub.createPlan("Plan B", address(usdc), PRICE * 2, INTERVAL);
        vm.stopPrank();

        // User1 subscribes to both
        vm.startPrank(user1);
        arcSub.subscribe(p0);
        arcSub.subscribe(p1);
        vm.stopPrank();

        // User2 subscribes to plan 0 only
        vm.prank(user2);
        arcSub.subscribe(p0);

        // getMerchantPlans
        uint256[] memory mPlans = arcSub.getMerchantPlans(merchant);
        assertEq(mPlans.length, 2);
        assertEq(mPlans[0], p0);
        assertEq(mPlans[1], p1);

        // getUserSubscribedPlans
        uint256[] memory u1Plans = arcSub.getUserSubscribedPlans(user1);
        assertEq(u1Plans.length, 2);

        uint256[] memory u2Plans = arcSub.getUserSubscribedPlans(user2);
        assertEq(u2Plans.length, 1);

        // getPlanSubscribers
        address[] memory p0Subs = arcSub.getPlanSubscribers(p0);
        assertEq(p0Subs.length, 2);

        address[] memory p1Subs = arcSub.getPlanSubscribers(p1);
        assertEq(p1Subs.length, 1);
        assertEq(p1Subs[0], user1);

        // getPlanCount
        assertEq(arcSub.getPlanCount(), 2);
    }
}
