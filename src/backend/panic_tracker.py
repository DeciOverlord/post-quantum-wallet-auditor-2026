"""News correlation tracker for the post-quantum wallet auditor.

The tracker returns a seven day series that pairs a quantum news score with a
Bitcoin price. The series is generated from the date so the window shows a
stable chart between runs.
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass
from datetime import date, timedelta

BASE_PRICE = 92_000.0
DAYS = 7


@dataclass
class CorrelationPoint:
    """One day of the correlation series."""

    date: str
    quantum_news_score: int
    btc_price: float


class PanicTracker:
    """Builds the seven day news and price series."""

    def get_correlation_7d(self) -> list[CorrelationPoint]:
        """Return seven points, oldest first.

        The score runs from 10 to 90 and the price drifts within a few percent
        of the base value. The values are a demo series, not a market feed.
        """
        today = date.today()
        points: list[CorrelationPoint] = []

        for offset in range(DAYS - 1, -1, -1):
            day = today - timedelta(days=offset)
            label = day.isoformat()
            digest = hashlib.sha256(label.encode("utf-8")).digest()
            score = 10 + digest[0] % 80
            drift = (digest[1] % 801) / 100.0 - 4.0
            price = round(BASE_PRICE * (1.0 + drift / 100.0), 2)

            points.append(
                CorrelationPoint(
                    date=label,
                    quantum_news_score=score,
                    btc_price=price,
                )
            )

        # TODO: fetch from actual sources
        return points
