/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

import { describe, expect, test } from "@odoo/hoot";
import {
    buildEthiopianMonth,
    buildEthiopianMonthItems,
    shiftEthiopianYear,
} from "../src/datetime_picker_patch";
import {
    ethiopianDaysInMonth,
    ethiopianToGregorian,
    gregorianToEthiopian,
} from "../src/ethiopian_dates";

const { DateTime } = luxon;

function toGregorianDate(year, month, day) {
    const date = ethiopianToGregorian(year, month, day);
    return DateTime.local(date.year, date.month, date.day);
}

describe("Ethiopian date picker navigation", () => {
    test("year selection contains all thirteen Ethiopian months", () => {
        const date = toGregorianDate(2019, 1, 1);
        const result = buildEthiopianMonthItems(
            date,
            date.minus({ years: 1 }),
            date.plus({ years: 1 })
        );

        expect(result.title).toBe("2019");
        expect(result.items.length).toBe(13);
        expect(ethiopianDaysInMonth(2019, 13)).toBe(6);
        expect(ethiopianDaysInMonth(2018, 13)).toBe(5);
    });

    test("year navigation preserves the date and clamps Pagume in a shorter year", () => {
        const leapYearPagumeSix = toGregorianDate(2019, 13, 6);
        const previousYear = shiftEthiopianYear(leapYearPagumeSix, -1);
        const ethiopian = gregorianToEthiopian(
            previousYear.year,
            previousYear.month,
            previousYear.day
        );

        expect(ethiopian.year).toBe(2018);
        expect(ethiopian.month).toBe(13);
        expect(ethiopian.day).toBe(5);
    });

    test("month grid uses Ethiopian day numbers and disables adjacent-month filler days", () => {
        const start = toGregorianDate(2019, 1, 1);
        const result = buildEthiopianMonth(
            start,
            {
                minDate: start.minus({ days: 7 }),
                maxDate: start.plus({ days: 40 }),
                isDateValid: () => true,
                dayCellClass: () => "",
                showWeekNumbers: false,
            },
            0
        );
        const days = result.weeks.flatMap((week) => week.days);
        const monthDays = days.filter((day) => !day.isOutOfRange);
        const fillerDays = days.filter((day) => day.isOutOfRange);

        expect(monthDays.length).toBe(30);
        expect(monthDays[0].label).toBe("1");
        expect(monthDays[29].label).toBe("30");
        expect(fillerDays.every((day) => !day.isValid)).toBe(true);
    });
});
