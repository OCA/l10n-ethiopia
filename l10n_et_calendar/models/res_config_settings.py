# Copyright (C) 2026 Michael Wassie
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

from odoo import fields, models


class ResConfigSettings(models.TransientModel):
    _inherit = "res.config.settings"

    l10n_et_calendar_month_names = fields.Selection(
        selection=[
            ("auto", "Follow the interface language"),
            ("amharic", "Amharic (መስከረም)"),
            ("english", "English (Meskerem)"),
        ],
        string="Month names",
        default="auto",
        config_parameter="l10n_et_calendar.month_names",
        help="Names shown for the Ethiopian months in the date picker.",
    )

    l10n_et_calendar_enabled = fields.Boolean(
        string="Ethiopian calendar",
        config_parameter="l10n_et_calendar.enabled",
        help="Show and enter dates in the Ethiopian calendar for all users, "
        "whatever their interface language.",
    )
