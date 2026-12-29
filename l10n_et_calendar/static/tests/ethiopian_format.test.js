/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

import { describe, expect, test } from "@odoo/hoot";
import { formatDate, formatDateTime } from "@web/core/l10n/dates";
import { localization } from "@web/core/l10n/localization";
import { session } from "@web/session";
import {
    ethiopianMonthName,
    formatEthiopianDate,
    formatEthiopianDateTime,
    usesEthiopianCalendar,
} from "../src/ethiopian_format";

const { DateTime } = luxon;

/** Runs `fn` with the calendar setting and interface language set, then restores both. */
function withSettings({ enabled, language }, fn) {
    const previousEnabled = session.l10n_et_calendar_enabled;
    const previousLanguage = localization.code;
    session.l10n_et_calendar_enabled = enabled;
    localization.code = language;
    try {
        return fn();
    } finally {
        session.l10n_et_calendar_enabled = previousEnabled;
        localization.code = previousLanguage;
    }
}

describe("Ethiopian calendar setting", () => {
    const value = DateTime.local(2026, 12, 28);

    test("enabled with Amharic shows Ethiopian dates", () => {
        withSettings({ enabled: true, language: "am_ET" }, () => {
            expect(usesEthiopianCalendar()).toBe(true);
            expect(formatEthiopianDate(value)).toBe("19/04/2019");
        });
    });

    test("enabled with English also shows Ethiopian dates", () => {
        withSettings({ enabled: true, language: "en_US" }, () => {
            expect(usesEthiopianCalendar()).toBe(true);
            expect(formatEthiopianDate(value)).toBe("19/04/2019");
            expect(formatEthiopianDateTime(value)).toContain("19/04/2019");
        });
    });

    test("enabled with French also shows Ethiopian dates", () => {
        withSettings({ enabled: true, language: "fr_FR" }, () => {
            expect(formatEthiopianDate(value)).toBe("19/04/2019");
        });
    });

    test("disabled with Amharic falls back to Gregorian", () => {
        withSettings({ enabled: false, language: "am_ET" }, () => {
            expect(usesEthiopianCalendar()).toBe(false);
            expect(formatEthiopianDate(value)).toBe(formatDate(value));
            expect(formatEthiopianDateTime(value)).toBe(formatDateTime(value));
        });
    });

    test("disabled by default falls back to Gregorian", () => {
        withSettings({ enabled: undefined, language: "en_US" }, () => {
            expect(formatEthiopianDate(value)).toBe(formatDate(value));
        });
    });
});

describe("Ethiopian month names", () => {
    /** Runs `fn` with the month-name setting and interface language, then restores both. */
    function withNames({ style, language }, fn) {
        const previousStyle = session.l10n_et_calendar_month_names;
        const previousLanguage = localization.code;
        session.l10n_et_calendar_month_names = style;
        localization.code = language;
        try {
            return fn();
        } finally {
            session.l10n_et_calendar_month_names = previousStyle;
            localization.code = previousLanguage;
        }
    }

    test("English setting gives English month names", () => {
        withNames({ style: "english", language: "am_ET" }, () => {
            expect(ethiopianMonthName(1)).toBe("Meskerem");
            expect(ethiopianMonthName(4)).toBe("Tahsas");
            expect(ethiopianMonthName(13)).toBe("Pagumen");
        });
    });

    test("Amharic setting gives Amharic names in any interface language", () => {
        withNames({ style: "amharic", language: "en_US" }, () => {
            expect(ethiopianMonthName(1)).toBe("መስከረም");
            expect(ethiopianMonthName(13)).toBe("ጳጉሜን");
        });
    });

    test("auto follows the interface language", () => {
        withNames({ style: "auto", language: "am_ET" }, () => {
            expect(ethiopianMonthName(3)).toBe("ኅዳር");
        });
        withNames({ style: "auto", language: "en_US" }, () => {
            expect(ethiopianMonthName(3)).toBe("Hidar");
        });
    });
});
