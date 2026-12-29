# Copyright (C) 2026 Michael Wassie
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

import datetime

from odoo.tests import HttpCase, TransactionCase, tagged

from ..ethiopian_dates import (
    ethiopian_days_in_month,
    ethiopian_to_gregorian,
    format_ethiopian_iso,
    gregorian_to_ethiopian,
)


@tagged("post_install", "-at_install")
class TestEthiopianDates(TransactionCase):
    def test_gregorian_to_ethiopian(self):
        self.assertEqual(gregorian_to_ethiopian(2026, 12, 28), (2019, 4, 19))

    def test_first_day_of_ethiopian_year(self):
        self.assertEqual(ethiopian_to_gregorian(2019, 1, 1), (2026, 9, 11))

    def test_last_day_before_ethiopian_leap_year_boundary(self):
        # Exercise the correction for the one-year-high estimate at the end
        # of an Ethiopian leap year.
        self.assertEqual(gregorian_to_ethiopian(2023, 9, 11), (2015, 13, 6))

    def test_round_trip(self):
        for date in [(2026, 1, 1), (2024, 2, 29), (2030, 12, 31)]:
            eth = gregorian_to_ethiopian(*date)
            self.assertEqual(ethiopian_to_gregorian(*eth), date)

    def test_pagume_length(self):
        self.assertEqual(ethiopian_days_in_month(2015, 13), 6)
        self.assertEqual(ethiopian_days_in_month(2016, 13), 5)
        self.assertEqual(ethiopian_days_in_month(2016, 1), 30)

    def test_format_iso_is_zero_padded(self):
        self.assertEqual(format_ethiopian_iso(datetime.date(2026, 9, 11)), "2019-01-01")
        self.assertFalse(format_ethiopian_iso(False))

    def test_move_computes_ethiopian_dates(self):
        journal = self.env["account.journal"].create(
            {"name": "ET test", "type": "general", "code": "ETT"}
        )
        move = self.env["account.move"].create(
            {
                "journal_id": journal.id,
                "date": datetime.date(2026, 12, 28),
                "invoice_date": datetime.date(2026, 9, 11),
            }
        )
        self.assertEqual(move.date_et, "2019-04-19")
        self.assertEqual(move.invoice_date_et, "2019-01-01")


@tagged("post_install", "-at_install")
class TestEthiopianSessionInfo(HttpCase):
    def test_session_info_includes_calendar_settings(self):
        parameters = self.env["ir.config_parameter"].sudo()
        parameters.set_param("l10n_et_calendar.enabled", "True")
        parameters.set_param("l10n_et_calendar.month_names", "amharic")

        self.authenticate("admin", "admin")
        info = self.make_jsonrpc_request("/web/session/get_session_info")

        self.assertTrue(info["l10n_et_calendar_enabled"])
        self.assertEqual(info["l10n_et_calendar_month_names"], "amharic")

        parameters.set_param("l10n_et_calendar.enabled", "False")
        parameters.set_param("l10n_et_calendar.month_names", "")
        info = self.make_jsonrpc_request("/web/session/get_session_info")
        self.assertFalse(info["l10n_et_calendar_enabled"])
        self.assertEqual(info["l10n_et_calendar_month_names"], "auto")
