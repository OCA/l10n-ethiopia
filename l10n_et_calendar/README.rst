.. image:: https://odoo-community.org/readme-banner-image
   :target: https://odoo-community.org/get-involved?utm_source=readme
   :alt: Odoo Community Association

===================
Ethiopia - Calendar
===================

.. |badge1| image:: https://img.shields.io/badge/maturity-Beta-yellow.png
    :target: https://odoo-community.org/page/development-status
    :alt: Beta
.. |badge2| image:: https://img.shields.io/badge/license-AGPL--3-blue.png
    :target: http://www.gnu.org/licenses/agpl-3.0-standalone.html
    :alt: License: AGPL-3
.. |badge3| image:: https://img.shields.io/badge/github-OCA%2Fl10n--ethiopia-lightgray.png?logo=github
    :target: https://github.com/OCA/l10n-ethiopia/tree/19.0/l10n_et_calendar
    :alt: OCA/l10n-ethiopia

|badge1| |badge2| |badge3|

Shows dates in the Ethiopian calendar in Odoo date pickers and date fields when
enabled in Settings. Works independently of the user's interface language.

Only the display and input change. Dates are still stored as Gregorian dates, so
sorting, filters, date arithmetic, reports, exports and integrations keep working
as they do in Odoo.

Trade-off: reports, exports and filters show Gregorian dates, because the
Ethiopian calendar is only used where users view and enter dates.

Configuration
=============

Go to **Settings → Ethiopia → Calendar**:

* Enable **Ethiopian calendar** to show and enter Ethiopian dates.
* Choose Amharic or English month names, or follow the interface language.

Features
========

* Ethiopian month and day navigation in date pickers, including Pagumen.
* Ethiopian date formatting and input for date and datetime fields.
* Gregorian date storage, preserving compatibility with Odoo data and APIs.

Bug Tracker
===========

Bugs are tracked on GitHub Issues: https://github.com/OCA/l10n-ethiopia/issues.
Please include the Odoo version and steps to reproduce when reporting an issue.

Credits
=======

Authors
~~~~~~~

* Michael Wassie

Maintainers
~~~~~~~~~~~

This module is maintained by its contributors.

This module is part of the OCA/l10n-ethiopia project:
https://github.com/OCA/l10n-ethiopia. You are welcome to contribute.
