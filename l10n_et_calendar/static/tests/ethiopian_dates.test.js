/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

import {describe, expect, test} from "@odoo/hoot";
import {
    ethiopianDaysInMonth,
    ethiopianToGregorian,
    gregorianToEthiopian,
} from "../src/ethiopian_dates";

describe("Ethiopian calendar conversion", () => {
    test("converts a Gregorian date to the Ethiopian calendar", () => {
        expect(gregorianToEthiopian(2026, 12, 28)).toEqual({
            year: 2019,
            month: 4,
            day: 19,
        });
    });

    test("converts the first day of the Ethiopian year", () => {
        expect(ethiopianToGregorian(2019, 1, 1)).toEqual({
            year: 2026,
            month: 9,
            day: 11,
        });
    });

    test("round trips dates across the calendar", () => {
        for (const [y, m, d] of [
            [2026, 1, 1],
            [2024, 2, 29],
            [2030, 12, 31],
        ]) {
            const e = gregorianToEthiopian(y, m, d);
            expect(ethiopianToGregorian(e.year, e.month, e.day)).toEqual({
                year: y,
                month: m,
                day: d,
            });
        }
    });

    test("Pagume has 6 days in leap years and 5 otherwise", () => {
        expect(ethiopianDaysInMonth(2015, 13)).toBe(6);
        expect(ethiopianDaysInMonth(2016, 13)).toBe(5);
        expect(ethiopianDaysInMonth(2016, 1)).toBe(30);
    });
});
