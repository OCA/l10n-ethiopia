# Copyright (C) 2026 Michael Wassie
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

{
    "name": "Ethiopia - Calendar",
    "summary": "Ethiopian calendar support for date fields",
    "version": "20.0.1.0.0",
    "license": "AGPL-3",
    "author": "Michael Wassie, Odoo Community Association (OCA)",
    "website": "https://github.com/OCA/l10n-ethiopia",
    "depends": ["account", "base_setup", "web"],
    "data": [
        "views/res_config_settings_views.xml",
    ],
    "assets": {
        "web.assets_backend": [
            "l10n_et_calendar/static/src/ethiopian_dates.js",
            "l10n_et_calendar/static/src/ethiopian_format.js",
            "l10n_et_calendar/static/src/datetimepicker_service.js",
            "l10n_et_calendar/static/src/datetime_picker_patch.js",
        ],
        "web.assets_unit_tests": [
            "l10n_et_calendar/static/tests/**/*",
        ],
    },
    "installable": True,
}
