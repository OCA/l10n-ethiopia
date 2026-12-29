# Copyright (C) 2026 Michael Wassie
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

from odoo import models


class IrHttp(models.AbstractModel):
    _inherit = "ir.http"

    def session_info(self):
        result = super().session_info()
        IrConfigSudo = self.env["ir.config_parameter"].sudo()
        result["l10n_et_calendar_enabled"] = (
            IrConfigSudo.get_param("l10n_et_calendar.enabled") == "True"
        )
        result["l10n_et_calendar_month_names"] = (
            IrConfigSudo.get_param("l10n_et_calendar.month_names") or "auto"
        )
        return result
