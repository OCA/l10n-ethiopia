/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

import {
    buildEthiopianMonth,
    buildEthiopianMonthItems,
    ethiopianMonthStart,
} from "../src/datetime_picker_patch";
import {describe, expect, test} from "@odoo/hoot";
import {session} from "@web/session";

const {DateTime} = luxon;

function withCalendarSettings(fn) {
    const previousEnabled = session.l10n_et_calendar_enabled;
    const previousNames = session.l10n_et_calendar_month_names;
    session.l10n_et_calendar_enabled = true;
    session.l10n_et_calendar_month_names = "english";
    try {
        return fn();
    } finally {
        session.l10n_et_calendar_enabled = previousEnabled;
        session.l10n_et_calendar_month_names = previousNames;
    }
}

describe("Ethiopian date picker precision", () => {
    test("month precision displays the Ethiopian year and all 13 Ethiopian months", () => {
        withCalendarSettings(() => {
            const focusDate = DateTime.local(2026, 12, 28);
            const {title, items} = buildEthiopianMonthItems(
                focusDate,
                DateTime.local(2020, 1, 1),
                DateTime.local(2035, 12, 31).endOf("day")
            );

            expect(title).toBe("2019");
            expect(items).toHaveLength(13);
            expect(items[0].label).toBe("Meskerem");
            expect(items[3].label).toBe("Tahsas");
            expect(items[12].label).toBe("Pagumen");
            expect(items[3].range[0].toISODate()).toBe("2026-12-10");
        });
    });

    test("a clamped focus date snaps to the first day of its Ethiopian month", () => {
        withCalendarSettings(() => {
            const clampedFocusDate = DateTime.local(2026, 12, 28);
            const start = ethiopianMonthStart(clampedFocusDate);
            expect(start.toISODate()).toBe("2026-12-10");
            expect(start.day).toBe(1);
        });
    });

    test("valid days stay selectable when no custom date validator is provided", () => {
        withCalendarSettings(() => {
            const start = ethiopianMonthStart(DateTime.local(2026, 12, 28));
            const end = start.plus({days: 29}).endOf("day");
            const month = buildEthiopianMonth(start, {
                minDate: start,
                maxDate: end,
                showWeekNumbers: false,
            });

            const selectableDays = month.weeks
                .flatMap((week) => week.days)
                .filter((day) => day.isValid);
            expect(selectableDays).toHaveLength(30);
        });
    });

    test("valid days remain selectable after drill-back with a constrained date range", () => {
        withCalendarSettings(() => {
            const clampedFocusDate = DateTime.local(2026, 12, 28);
            const start = ethiopianMonthStart(clampedFocusDate);
            const minDate = start.plus({days: 5}).startOf("day");
            const maxDate = start.plus({days: 29}).endOf("day");
            const month = buildEthiopianMonth(start, {
                minDate,
                maxDate,
                isDateValid: () => true,
                showWeekNumbers: false,
            });

            const days = month.weeks.flatMap((week) => week.days);
            const selectableDays = days.filter((day) => day.isValid);
            expect(selectableDays.length).toBe(25);
            expect(selectableDays.every((day) => !day.isOutOfRange)).toBe(true);
            expect(selectableDays[0].range[0].toISODate()).toBe("2026-12-15");
        });
    });
});
