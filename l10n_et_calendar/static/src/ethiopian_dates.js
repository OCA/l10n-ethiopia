/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).
//
// Conversion between Gregorian and Ethiopian (Ethiopic) calendar dates.
// The Ethiopian year has 12 months of 30 days and a 13th month (Pagume)
// of 5 days, or 6 in leap years (years where year % 4 === 3).

// Julian Day Number of 1 Meskerem, year 1 (Ethiopian era).
const EPOCH = 1724221;

/**
 * Julian Day Number for a Gregorian calendar date.
 * @param {Number} year
 * @param {Number} month 1-12
 * @param {Number} day 1-31
 * @returns {Number}
 */
export function gregorianToJdn(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return (
        day +
        Math.floor((153 * m + 2) / 5) +
        365 * y +
        Math.floor(y / 4) -
        Math.floor(y / 100) +
        Math.floor(y / 400) -
        32045
    );
}

/**
 * Gregorian calendar date for a Julian Day Number.
 * @param {Number} jdn
 * @returns {{year: number, month: number, day: number}}
 */
export function jdnToGregorian(jdn) {
    const a = jdn + 32044;
    const b = Math.floor((4 * a + 3) / 146097);
    const c = a - Math.floor((146097 * b) / 4);
    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor((1461 * d) / 4);
    const m = Math.floor((5 * e + 2) / 153);
    return {
        day: e - Math.floor((153 * m + 2) / 5) + 1,
        month: m + 3 - 12 * Math.floor(m / 10),
        year: 100 * b + d - 4800 + Math.floor(m / 10),
    };
}

/**
 * Day count (from the epoch) of the first day of an Ethiopian year.
 * @param {Number} year
 * @returns {Number}
 */
function yearStart(year) {
    return 365 * (year - 1) + Math.floor(year / 4);
}

/**
 * Ethiopian calendar date for a Gregorian date.
 * @param {Number} year
 * @param {Number} month 1-12
 * @param {Number} day 1-31
 * @returns {{year: number, month: number, day: number}} month 1-13
 */
export function gregorianToEthiopian(year, month, day) {
    const n = gregorianToJdn(year, month, day) - EPOCH;
    let ethYear = Math.floor((4 * n + 3) / 1461) + 1;
    // The estimate can be one year too high near the end of a leap year.
    if (n < yearStart(ethYear)) {
        ethYear -= 1;
    }
    const dayOfYear = n - yearStart(ethYear);
    const ethMonth = Math.floor(dayOfYear / 30) + 1;
    return {
        year: ethYear,
        month: ethMonth,
        day: dayOfYear - 30 * (ethMonth - 1) + 1,
    };
}

/**
 * Gregorian calendar date for an Ethiopian date.
 * @param {Number} year
 * @param {Number} month 1-13
 * @param {Number} day
 * @returns {{year: number, month: number, day: number}}
 */
export function ethiopianToGregorian(year, month, day) {
    const jdn =
        EPOCH + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day - 1;
    return jdnToGregorian(jdn);
}

/**
 * Number of days in an Ethiopian month.
 * @param {Number} year
 * @param {Number} month 1-13
 * @returns {Number}
 */
export function ethiopianDaysInMonth(year, month) {
    if (month < 13) {
        return 30;
    }
    return year % 4 === 3 ? 6 : 5;
}
