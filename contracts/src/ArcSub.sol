// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
}

contract ArcSub {
    // ─── Structs ──────────────────────────────────────────────
    struct Plan {
        uint256 id;
        address merchant;
        address token;
        uint256 price;
        uint256 interval;
        string name;
        bool active;
    }

    struct Subscription {
        uint256 planId;
        address subscriber;
        uint256 nextPaymentAt;
        bool active;
        uint256 totalPaid;
        uint256 paymentCount;
    }

    // ─── State ────────────────────────────────────────────────
    uint256 public nextPlanId;
    uint256 public immutable minInterval;

    mapping(uint256 => Plan) public plans;
    mapping(uint256 => address[]) internal _planSubscribers;
    mapping(uint256 => mapping(address => Subscription)) public subscriptions;
    mapping(address => uint256[]) internal _merchantPlans;
    mapping(address => uint256[]) internal _userSubscribedPlans;

    // ─── Events ───────────────────────────────────────────────
    event PlanCreated(
        uint256 indexed planId,
        address indexed merchant,
        address indexed token,
        uint256 price,
        uint256 interval,
        string name
    );

    event Subscribed(
        uint256 indexed planId,
        address indexed subscriber,
        uint256 nextPaymentAt
    );

    event SubscriptionCharged(
        uint256 indexed planId,
        address indexed subscriber,
        address indexed merchant,
        uint256 amount,
        uint256 nextPaymentAt
    );

    event SubscriptionCancelled(
        uint256 indexed planId,
        address indexed subscriber
    );

    event PlanDeactivated(uint256 indexed planId);

    // ─── Constructor ──────────────────────────────────────────
    constructor(uint256 _minInterval) {
        minInterval = _minInterval;
    }

    // ─── Merchant Functions ───────────────────────────────────

    function createPlan(
        string calldata _name,
        address _token,
        uint256 _price,
        uint256 _interval
    ) external returns (uint256 planId) {
        require(bytes(_name).length > 0, "EMPTY_NAME");
        require(_token != address(0), "INVALID_TOKEN");
        require(_price > 0, "INVALID_PRICE");
        require(_interval >= minInterval, "INTERVAL_TOO_SHORT");

        planId = nextPlanId++;
        plans[planId] = Plan({
            id: planId,
            merchant: msg.sender,
            token: _token,
            price: _price,
            interval: _interval,
            name: _name,
            active: true
        });

        _merchantPlans[msg.sender].push(planId);

        emit PlanCreated(planId, msg.sender, _token, _price, _interval, _name);
    }

    function deactivatePlan(uint256 _planId) external {
        Plan storage plan = plans[_planId];
        require(plan.merchant == msg.sender, "NOT_MERCHANT");
        require(plan.active, "ALREADY_INACTIVE");

        plan.active = false;
        emit PlanDeactivated(_planId);
    }

    function charge(address _subscriber, uint256 _planId) external {
        Plan storage plan = plans[_planId];
        require(plan.merchant == msg.sender, "NOT_MERCHANT");

        Subscription storage sub = subscriptions[_planId][_subscriber];
        require(sub.active, "SUBSCRIPTION_INACTIVE");
        require(block.timestamp >= sub.nextPaymentAt, "NOT_DUE");

        IERC20 token = IERC20(plan.token);
        require(
            token.transferFrom(_subscriber, plan.merchant, plan.price),
            "TRANSFER_FAILED"
        );

        sub.nextPaymentAt += plan.interval;
        sub.totalPaid += plan.price;
        sub.paymentCount++;

        emit SubscriptionCharged(
            _planId,
            _subscriber,
            plan.merchant,
            plan.price,
            sub.nextPaymentAt
        );
    }

    // ─── User Functions ───────────────────────────────────────

    function subscribe(uint256 _planId) external {
        require(_planId < nextPlanId, "PLAN_NOT_FOUND");

        Plan storage plan = plans[_planId];
        require(plan.active, "PLAN_INACTIVE");
        require(msg.sender != plan.merchant, "MERCHANT_CANNOT_SUBSCRIBE");

        Subscription storage sub = subscriptions[_planId][msg.sender];
        require(!sub.active, "ALREADY_SUBSCRIBED");

        // Charge initial payment immediately
        IERC20 token = IERC20(plan.token);
        require(
            token.transferFrom(msg.sender, plan.merchant, plan.price),
            "TRANSFER_FAILED"
        );

        uint256 nextPayment = block.timestamp + plan.interval;

        subscriptions[_planId][msg.sender] = Subscription({
            planId: _planId,
            subscriber: msg.sender,
            nextPaymentAt: nextPayment,
            active: true,
            totalPaid: plan.price,
            paymentCount: 1
        });

        _planSubscribers[_planId].push(msg.sender);
        _userSubscribedPlans[msg.sender].push(_planId);

        emit Subscribed(_planId, msg.sender, nextPayment);
        emit SubscriptionCharged(
            _planId,
            msg.sender,
            plan.merchant,
            plan.price,
            nextPayment
        );
    }

    function cancel(uint256 _planId) external {
        Subscription storage sub = subscriptions[_planId][msg.sender];
        require(sub.active, "NOT_ACTIVE");

        sub.active = false;
        emit SubscriptionCancelled(_planId, msg.sender);
    }

    // ─── View Functions ───────────────────────────────────────

    function getMerchantPlans(address _merchant) external view returns (uint256[] memory) {
        return _merchantPlans[_merchant];
    }

    function getUserSubscribedPlans(address _user) external view returns (uint256[] memory) {
        return _userSubscribedPlans[_user];
    }

    function getPlanSubscribers(uint256 _planId) external view returns (address[] memory) {
        return _planSubscribers[_planId];
    }

    function getPlanCount() external view returns (uint256) {
        return nextPlanId;
    }
}
