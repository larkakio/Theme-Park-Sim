// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Daily on-chain check-in for Base. User pays only L2 gas — no ETH to the contract.
contract CheckIn {
    mapping(address => uint256) public lastCheckInDay;
    mapping(address => uint256) public streak;

    event CheckedIn(address indexed user, uint256 indexed day, uint256 streakCount);

    error AlreadyCheckedIn();
    error ValueNotAllowed();

    function currentDay() public view returns (uint256) {
        return block.timestamp / 1 days;
    }

    /// @dev Reverts if msg.value > 0. One successful call per calendar day per address.
    function checkIn() external payable {
        if (msg.value != 0) revert ValueNotAllowed();

        uint256 day = currentDay();
        uint256 last = lastCheckInDay[msg.sender];

        if (last == day) revert AlreadyCheckedIn();

        uint256 newStreak = 1;
        if (last != 0 && last == day - 1) {
            newStreak = streak[msg.sender] + 1;
        }

        lastCheckInDay[msg.sender] = day;
        streak[msg.sender] = newStreak;

        emit CheckedIn(msg.sender, day, newStreak);
    }
}
