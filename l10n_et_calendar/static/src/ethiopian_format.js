/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).
//
// Text formatting and parsing of dates in the Ethiopian calendar, used by the
// date inputs when the calendar is enabled in settings. Values stay Gregorian.

import {
    ethiopianDaysInMonth,
    ethiopianToGregorian,
    gregorianToEthiopian,
} from "./ethiopian_dates";
import {
    formatDate,
    formatDateTime,
    parseDate,
    parseDateTime,
} from "@web/core/l10n/dates";
import {localization} from "@web/core/l10n/localization";
import {session} from "@web/session";

const {DateTime} = luxon;

const ETHIOPIAN_DATE = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/;

/** @returns {Boolean} */
export function usesEthiopianCalendar() {
    return Boolean(session.l10n_et_calendar_enabled);
}

const MONTH_NAMES = {
    amharic: [
        "መስከረም",
        "ጥቅምት",
        "ኅዳር",
        "ታኅሣሥ",
        "ጥር",
        "የካቲት",
        "መጋቢት",
        "ሚያዝያ",
        "ግንቦት",
        "ሰኔ",
        "ሐምሌ",
        "ነሐሴ",
        "ጳጉሜን",
    ],
    english: [
        "Meskerem",
        "Tikimt",
        "Hidar",
        "Tahsas",
        "Tir",
        "Yekatit",
        "Megabit",
        "Miyazia",
        "Ginbot",
        "Sene",
        "Hamle",
        "Nehasse",
        "Pagumen",
    ],
};

/**
 * Name of an Ethiopian month (1 to 13) in the style chosen in settings:
 * Amharic, English, or (default) Amharic when the interface language is Amharic.
 */
export function ethiopianMonthName(month) {
    const style = session.l10n_et_calendar_month_names || "auto";
    const amharic =
        style === "amharic" ||
        (style === "auto" && /^am/i.test(localization.code || ""));
    return (amharic ? MONTH_NAMES.amharic : MONTH_NAMES.english)[month - 1];
}

const pad = (n) => String(n).padStart(2, "0");

/** DD/MM/YYYY in the Ethiopian calendar. */
function formatEthiopianDay(value) {
    const e = gregorianToEthiopian(value.year, value.month, value.day);
    return `${pad(e.day)}/${pad(e.month)}/${e.year}`;
}

/**
 * Reads an Ethiopian DD/MM/YYYY string. Returns a Gregorian DateTime, or null if
 * the text is not an Ethiopian date that exists.
 */
function readEthiopianDay(text) {
    const match = String(text).match(ETHIOPIAN_DATE);
    if (!match) {
        return null;
    }
    const [day, month, year] = match.slice(1).map(Number);
    if (month < 1 || month > 13 || day < 1 || day > ethiopianDaysInMonth(year, month)) {
        return null;
    }
    const g = ethiopianToGregorian(year, month, day);
    return DateTime.local(g.year, g.month, g.day);
}

export function formatEthiopianDate(value, options = {}) {
    if (!value || !usesEthiopianCalendar() || options.format) {
        return formatDate(value, options);
    }
    return formatEthiopianDay(value);
}

export function formatEthiopianDateTime(value, options = {}) {
    if (!value || !usesEthiopianCalendar() || options.format) {
        return formatDateTime(value, options);
    }
    const gregorianDay = formatDate(value);
    const full = formatDateTime(value, options);
    if (!full.startsWith(gregorianDay)) {
        return full;
    }
    return formatEthiopianDay(value) + full.slice(gregorianDay.length);
}

export function parseEthiopianDate(text, options = {}) {
    if (!usesEthiopianCalendar() || options.format) {
        return parseDate(text, options);
    }
    const day = readEthiopianDay(text);
    return day ?? parseDate(text, options);
}

export function parseEthiopianDateTime(text, options = {}) {
    if (!usesEthiopianCalendar() || options.format) {
        return parseDateTime(text, options);
    }
    const day = readEthiopianDay(text);
    if (!day) {
        return parseDateTime(text, options);
    }
    // Replace the Ethiopian date with its Gregorian text, keep the time as typed.
    const rest = String(text).replace(ETHIOPIAN_DATE, "");
    return parseDateTime(`${formatDate(day)}${rest}`, options);
}
