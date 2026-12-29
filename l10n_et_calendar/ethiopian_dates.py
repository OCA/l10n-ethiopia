# Copyright (C) 2026 Michael Wassie
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl.html).

"""Conversion between Gregorian and Ethiopian (Ethiopic) calendar dates.

Port of static/src/ethiopian_dates.js. The Ethiopian year has 12 months of
30 days and a 13th month (Pagume) of 5 days, or 6 in leap years.
"""

# Julian Day Number of 1 Meskerem, year 1 (Ethiopian era).
EPOCH = 1724221


def gregorian_to_jdn(year, month, day):
    """Julian Day Number for a Gregorian calendar date."""
    a = (14 - month) // 12
    y = year + 4800 - a
    m = month + 12 * a - 3
    return day + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045


def jdn_to_gregorian(jdn):
    """Gregorian (year, month, day) for a Julian Day Number."""
    a = jdn + 32044
    b = (4 * a + 3) // 146097
    c = a - (146097 * b) // 4
    d = (4 * c + 3) // 1461
    e = c - (1461 * d) // 4
    m = (5 * e + 2) // 153
    day = e - (153 * m + 2) // 5 + 1
    month = m + 3 - 12 * (m // 10)
    year = 100 * b + d - 4800 + m // 10
    return year, month, day


def _year_start(year):
    """Day count from the epoch of the first day of an Ethiopian year."""
    return 365 * (year - 1) + year // 4


def gregorian_to_ethiopian(year, month, day):
    """Ethiopian (year, month, day) for a Gregorian date; month is 1-13."""
    n = gregorian_to_jdn(year, month, day) - EPOCH
    eth_year = (4 * n + 3) // 1461 + 1
    # The estimate can be one year too high near the end of a leap year.
    if n < _year_start(eth_year):
        eth_year -= 1
    day_of_year = n - _year_start(eth_year)
    eth_month = day_of_year // 30 + 1
    return eth_year, eth_month, day_of_year - 30 * (eth_month - 1) + 1


def ethiopian_to_gregorian(year, month, day):
    """Gregorian (year, month, day) for an Ethiopian date; month is 1-13."""
    jdn = EPOCH + 365 * (year - 1) + year // 4 + 30 * (month - 1) + day - 1
    return jdn_to_gregorian(jdn)


def ethiopian_days_in_month(year, month):
    """Number of days in an Ethiopian month."""
    if month < 13:
        return 30
    return 6 if year % 4 == 3 else 5


def format_ethiopian_iso(date):
    """Ethiopian date as YYYY-MM-DD text, which sorts in calendar order."""
    if not date:
        return False
    year, month, day = gregorian_to_ethiopian(date.year, date.month, date.day)
    return f"{year:04d}-{month:02d}-{day:02d}"
