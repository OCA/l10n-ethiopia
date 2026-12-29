# Copyright (C) 2026 Michael Wassie
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

from odoo import api, fields, models

from ..ethiopian_dates import format_ethiopian_iso


class AccountMove(models.Model):
    _inherit = "account.move"

    # Stored Ethiopian copies of the Gregorian dates. The Gregorian fields stay
    # the source of truth; these are derived from them and stored so that
    # exports, reports and filters can use them.
    date_et = fields.Char(
        string="Accounting Date (Ethiopian)",
        compute="_compute_ethiopian_dates",
        store=True,
        readonly=True,
        help="Ethiopian calendar form of the accounting date, as YYYY-MM-DD.",
    )
    invoice_date_et = fields.Char(
        string="Invoice Date (Ethiopian)",
        compute="_compute_ethiopian_dates",
        store=True,
        readonly=True,
        help="Ethiopian calendar form of the invoice date, as YYYY-MM-DD.",
    )

    @api.depends("date", "invoice_date")
    def _compute_ethiopian_dates(self):
        for move in self:
            move.date_et = format_ethiopian_iso(move.date)
            move.invoice_date_et = format_ethiopian_iso(move.invoice_date)
