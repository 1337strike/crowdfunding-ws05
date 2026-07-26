// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CrowdfundTracker {
    address public owner;
    uint256 public goal;
    uint256 public totalRaised;
    
    mapping(address => uint256) public contributions;

    event ContributionReceived(address contributor, uint256 amount);
    event GoalReached(uint256 totalAmount);
    event FundsWithdrawn(address owner, uint256 amount);

    constructor(uint256 _goal) {
        owner = msg.sender;
        goal = _goal;
    }

    function contribute() public payable {
        require(msg.value > 0, "Contribution must be greater than 0");
        
        contributions[msg.sender] += msg.value;
        totalRaised += msg.value;

        emit ContributionReceived(msg.sender, msg.value);

        if (totalRaised >= goal) {
            emit GoalReached(totalRaised);
        }
    }

    function withdraw() public {
        require(msg.sender == owner, "Only the owner can withdraw");
        require(totalRaised >= goal, "Goal has not been reached yet");

        uint256 amount = address(this).balance;
        totalRaised = 0; 
        
        (bool success, ) = owner.call{value: amount}("");
        require(success, "Transfer failed.");

        emit FundsWithdrawn(owner, amount);
    }

    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
}