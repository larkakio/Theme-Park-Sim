// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CheckIn} from "../src/CheckIn.sol";

contract CheckInTest is Test {
    CheckIn public c;
    address alice = address(0xA11CE);

    function setUp() public {
        c = new CheckIn();
    }

    function test_checkIn_firstTime_setsStreakOne() public {
        vm.warp(1_700_000_000);
        vm.prank(alice);
        vm.expectEmit(true, true, true, true);
        emit CheckIn.CheckedIn(alice, block.timestamp / 1 days, 1);
        c.checkIn{value: 0}();

        assertEq(c.lastCheckInDay(alice), block.timestamp / 1 days);
        assertEq(c.streak(alice), 1);
    }

    function test_checkIn_revertsWithValue() public {
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        vm.expectRevert(CheckIn.ValueNotAllowed.selector);
        c.checkIn{value: 1 wei}();
    }

    function test_checkIn_twiceSameDay_reverts() public {
        vm.warp(1_700_000_000);
        vm.startPrank(alice);
        c.checkIn();
        vm.expectRevert(CheckIn.AlreadyCheckedIn.selector);
        c.checkIn();
        vm.stopPrank();
    }

    function test_checkIn_nextDay_incrementsStreak() public {
        uint256 t0 = 1_700_000_000;
        vm.warp(t0);
        vm.prank(alice);
        c.checkIn();

        uint256 nextDayStart = (t0 / 1 days + 1) * 1 days;
        vm.warp(nextDayStart);

        vm.prank(alice);
        c.checkIn();

        assertEq(c.streak(alice), 2);
    }

    function test_checkIn_afterGap_resetsStreak() public {
        vm.warp(1_700_000_000);
        vm.prank(alice);
        c.checkIn();

        vm.warp(block.timestamp + 3 days);

        vm.prank(alice);
        c.checkIn();

        assertEq(c.streak(alice), 1);
    }
}
