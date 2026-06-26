// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract WelfarePolicy {
    address public owner;

    struct Rule {
        string name;
        string ruleType;
        uint256 maxAmount;
        string appliesTo;
        string description;
        bool active;
    }

    Rule[] public rules;

    event RuleAdded(uint256 indexed index, string name, uint256 maxAmount, string appliesTo);
    event RuleStatusChanged(uint256 indexed index, bool active);
    event DistributionValidated(address indexed caller, uint256 amount, string purpose, bool accepted, string reason);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
        _addRule(
            "Max Employee Welfare Distribution",
            "Max Per Employee",
            500,
            "Employee Welfare",
            "Maximum 500 CHF per employee welfare distribution."
        );
        _addRule(
            "Christmas Gift Limit",
            "Max Per Employee",
            200,
            "Christmas Gift",
            "Maximum 200 CHF for Christmas gifts per employee per year."
        );
        _addRule(
            "Bonus Cap",
            "Max Distribution Amount",
            1000,
            "Bonus",
            "Maximum bonus distribution capped at 1000 CHF per transaction."
        );
    }

    function addRule(
        string calldata name,
        string calldata ruleType,
        uint256 maxAmount,
        string calldata appliesTo,
        string calldata description
    ) external onlyOwner {
        _addRule(name, ruleType, maxAmount, appliesTo, description);
    }

    function setRuleActive(uint256 index, bool active) external onlyOwner {
        require(index < rules.length, "Rule not found");
        rules[index].active = active;
        emit RuleStatusChanged(index, active);
    }

    function getRuleCount() external view returns (uint256) {
        return rules.length;
    }

    function validateDistribution(uint256 amount, string calldata purpose) external returns (bool, string memory) {
        (bool accepted, string memory reason) = _validate(amount, purpose);
        emit DistributionValidated(msg.sender, amount, purpose, accepted, reason);
        return (accepted, reason);
    }

    function validateDistributionView(uint256 amount, string calldata purpose) external view returns (bool, string memory) {
        return _validate(amount, purpose);
    }

    function _validate(uint256 amount, string calldata purpose) internal view returns (bool, string memory) {
        for (uint256 i = 0; i < rules.length; i += 1) {
            Rule storage rule = rules[i];
            if (!rule.active) continue;
            bool appliesToPurpose = _eq(rule.appliesTo, purpose) || _eq(rule.appliesTo, "All Distributions");
            if (appliesToPurpose && amount > rule.maxAmount) {
                return (false, rule.name);
            }
        }
        return (true, "Accepted");
    }

    function _addRule(
        string memory name,
        string memory ruleType,
        uint256 maxAmount,
        string memory appliesTo,
        string memory description
    ) private {
        rules.push(Rule(name, ruleType, maxAmount, appliesTo, description, true));
        emit RuleAdded(rules.length - 1, name, maxAmount, appliesTo);
    }

    function _eq(string memory a, string memory b) private pure returns (bool) {
        return keccak256(bytes(a)) == keccak256(bytes(b));
    }
}
