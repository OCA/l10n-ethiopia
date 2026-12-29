/** @odoo-module **/
// Copyright (C) 2026 Michael Wassie
// License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).
//
// Shows the month view of the date picker in the Ethiopian calendar when the
// calendar is enabled in settings. Stored values stay Gregorian.

import {
    ethiopianDaysInMonth,
    ethiopianToGregorian,
    gregorianToEthiopian,
} from "./ethiopian_dates";
import {isInRange, today} from "@web/core/l10n/dates";
import {DateTimePicker} from "@web/core/datetime/datetime_picker";
import {ethiopianMonthName} from "./ethiopian_format";
import {localization} from "@web/core/l10n/localization";
import {patch} from "@web/core/utils/patch";
import {session} from "@web/session";

const {DateTime, Info} = luxon;

const DAYS_PER_WEEK = 7;
const WEEKS_PER_MONTH = 6;

/** @returns {Boolean} true when the Ethiopian calendar is enabled in settings */
function usesEthiopianCalendar() {
    return Boolean(session.l10n_et_calendar_enabled);
}

/**
 * First day (local midnight) of the Ethiopian month containing `date`.
 * @param {DateTime} date
 */
export function ethiopianMonthStart(date) {
    const e = gregorianToEthiopian(date.year, date.month, date.day);
    const g = ethiopianToGregorian(e.year, e.month, 1);
    return DateTime.local(g.year, g.month, g.day);
}

/**
 * First day of the Ethiopian month after the one starting at `start`.
 * @param {DateTime} start
 */
function nextEthiopianMonthStart(start) {
    const e = gregorianToEthiopian(start.year, start.month, start.day);
    const year = e.month === 13 ? e.year + 1 : e.year;
    const month = e.month === 13 ? 1 : e.month + 1;
    const g = ethiopianToGregorian(year, month, 1);
    return DateTime.local(g.year, g.month, g.day);
}

/** Move a date by Ethiopian years, preserving its Ethiopian month and day. */
export function shiftEthiopianYear(date, amount) {
    const e = gregorianToEthiopian(date.year, date.month, date.day);
    const year = e.year + amount;
    const day = Math.min(e.day, ethiopianDaysInMonth(year, e.month));
    const g = ethiopianToGregorian(year, e.month, day);
    return DateTime.local(g.year, g.month, g.day);
}

/**
 * Creates the 13 Ethiopian month items for the month-selection precision.
 * Each item's range remains a Gregorian DateTime range for Odoo's selection API.
 */
export function buildEthiopianMonthItems(date, minDate, maxDate) {
    const e = gregorianToEthiopian(date.year, date.month, date.day);
    const items = Array.from({length: 13}, (_, index) => {
        const month = index + 1;
        const g = ethiopianToGregorian(e.year, month, 1);
        const start = DateTime.local(g.year, g.month, g.day);
        const end = start
            .plus({days: ethiopianDaysInMonth(e.year, month) - 1})
            .endOf("day");
        const range = [start, end];
        return {
            id: `__ethiopian_month__${month}`,
            includesToday: isInRange(today(), range),
            isOutOfRange: false,
            isValid: isInRange(range, [minDate, maxDate]),
            label: ethiopianMonthName(month),
            range,
            extraClass: "",
        };
    });
    return {title: String(e.year), items};
}

/** Same week start rule as the Odoo picker. */
const getStartOfWeek = (date) => {
    const {weekStart} = localization;
    return date.set({weekday: date.weekday < weekStart ? weekStart - 7 : weekStart});
};

/**
 * Builds one Ethiopian month of the day grid, in the same shape the Odoo picker uses.
 * @param {DateTime} start first day of the Ethiopian month
 * @param {Object} params picker getter params
 */
export function buildEthiopianMonth(start, params, index = 0) {
    const e = gregorianToEthiopian(start.year, start.month, start.day);
    const end = start.plus({days: ethiopianDaysInMonth(e.year, e.month) - 1});
    const monthRange = [start.startOf("day"), end.endOf("day")];
    const {isDateValid, dayCellClass, maxDate, minDate, showWeekNumbers} = params;

    const weeks = [];
    const firstDay = getStartOfWeek(start);
    for (let w = 0; w < WEEKS_PER_MONTH; w++) {
        const weekDayItems = [];
        for (let d = 0; d < DAYS_PER_WEEK; d++) {
            const day = firstDay.plus({days: w * DAYS_PER_WEEK + d});
            const dayRange = [day.startOf("day"), day.endOf("day")];
            const ed = gregorianToEthiopian(day.year, day.month, day.day);
            const isInEthiopianMonth = isInRange(day, monthRange);
            const isWithinPickerRange = isInRange(dayRange, [minDate, maxDate]);
            weekDayItems.push({
                id: day.toISODate(),
                includesToday: isInRange(today(), dayRange),
                isOutOfRange: !isInEthiopianMonth,
                // Do not let adjacent-month filler cells affect the caller's date validator.
                isValid:
                    isInEthiopianMonth &&
                    isWithinPickerRange &&
                    (isDateValid ? Boolean(isDateValid(day)) : true),
                label: String(ed.day),
                range: dayRange,
                extraClass: dayCellClass?.(day) || "",
            });
        }
        weeks.push({
            number: weekDayItems[3].range[0].weekNumber,
            days: weekDayItems,
        });
    }

    const daysOfWeek = weeks[0].days.map((d) => [
        d.range[0].weekdayShort,
        d.range[0].weekdayLong,
        Info.weekdays("narrow", {locale: d.range[0].locale})[d.range[0].weekday - 1],
    ]);
    if (showWeekNumbers) {
        daysOfWeek.unshift(["#", "Week numbers", "#"]);
    }

    return {id: `__month__${index}`, number: e.month, daysOfWeek, weeks};
}

patch(DateTimePicker.prototype, {
    onWillRender() {
        super.onWillRender();
        if (!usesEthiopianCalendar()) {
            return;
        }

        if (this.state.precision === "months") {
            const {title, items} = buildEthiopianMonthItems(
                this.state.focusDate,
                this.minDate,
                this.maxDate
            );
            this.title = title;
            this.items = items;
            return;
        }

        if (this.activePrecisionLevel?.step?.month !== 1) {
            return;
        }

        const {dayCellClass, isDateValid, range, showWeekNumbers} = this.props;
        const params = {
            isDateValid,
            dayCellClass,
            maxDate: this.maxDate,
            minDate: this.minDate,
            showWeekNumbers: showWeekNumbers ?? !range,
        };

        const starts = [ethiopianMonthStart(this.state.focusDate)];
        if (this.additionalMonth) {
            starts.push(nextEthiopianMonthStart(starts[0]));
        }
        this.title = starts.map((start) => {
            const e = gregorianToEthiopian(start.year, start.month, start.day);
            return `${ethiopianMonthName(e.month)} ${e.year}`;
        });
        this.items = starts.map((start, i) => buildEthiopianMonth(start, params, i));
    },

    zoomIn(date) {
        const isEthiopianMonthSelection =
            usesEthiopianCalendar() && this.state.precision === "months";
        const didZoom = super.zoomIn(date);
        if (didZoom && isEthiopianMonthSelection) {
            // Core clamps the clicked month start to minDate/maxDate. Snap that
            // clamped date back to the first day of its Ethiopian month so the
            // day grid and its range checks use one calendar boundary.
            this.state.focusDate = ethiopianMonthStart(this.state.focusDate);
        }
        return didZoom;
    },

    next(ev) {
        if (!usesEthiopianCalendar()) {
            return super.next(ev);
        }
        if (this.state.precision === "months") {
            ev.preventDefault();
            this.state.focusDate = this.clamp(
                shiftEthiopianYear(this.state.focusDate, 1)
            );
            return;
        }
        if (this.activePrecisionLevel?.step?.month !== 1) {
            return super.next(ev);
        }
        ev.preventDefault();
        const start = ethiopianMonthStart(this.state.focusDate);
        this.state.focusDate = this.clamp(nextEthiopianMonthStart(start));
    },

    previous(ev) {
        if (!usesEthiopianCalendar()) {
            return super.previous(ev);
        }
        if (this.state.precision === "months") {
            ev.preventDefault();
            this.state.focusDate = this.clamp(
                shiftEthiopianYear(this.state.focusDate, -1)
            );
            return;
        }
        if (this.activePrecisionLevel?.step?.month !== 1) {
            return super.previous(ev);
        }
        ev.preventDefault();
        const start = ethiopianMonthStart(this.state.focusDate);
        this.state.focusDate = this.clamp(ethiopianMonthStart(start.minus({days: 1})));
    },
});
