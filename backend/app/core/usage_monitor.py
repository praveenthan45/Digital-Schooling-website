"""AI usage monitoring and configurable daily spending/request limits."""

from datetime import datetime, timezone
from threading import Lock

from app.core.exceptions import AppError


class SpendingLimitExceededError(AppError):
    def __init__(self, message: str = "Daily AI usage or spending limit reached.") -> None:
        super().__init__(message, status_code=429, code="usage_limit_exceeded")


def _today_key() -> str:
    return datetime.now(timezone.utc).date().isoformat()


def estimate_tokens_rough(text: str) -> int:
    return max(1, len((text or "").split()) * 4 // 3)


class AIUsageMonitor:
    """Thread-safe daily token, request, and estimated USD spend tracker."""

    def __init__(
        self,
        *,
        cost_per_1k_input_usd: float = 0.00015,
        cost_per_1k_output_usd: float = 0.00060,
    ) -> None:
        self._lock = Lock()
        self._cost_in = cost_per_1k_input_usd
        self._cost_out = cost_per_1k_output_usd
        self._days: dict[str, dict] = {}

    def _bucket(self, day: str) -> dict:
        return self._days.setdefault(
            day,
            {
                "date": day,
                "requests": 0,
                "input_tokens": 0,
                "output_tokens": 0,
                "estimated_usd": 0.0,
            },
        )

    def check_limits(self, *, max_daily_requests: int, daily_budget_usd: float) -> None:
        day = _today_key()
        with self._lock:
            b = self._bucket(day)
            if b["requests"] >= max_daily_requests:
                raise SpendingLimitExceededError(
                    f"Daily AI request limit ({max_daily_requests}) has been reached. Please try again tomorrow."
                )
            if b["estimated_usd"] >= daily_budget_usd:
                raise SpendingLimitExceededError(
                    f"Daily AI spending budget (${daily_budget_usd:.2f}) has been reached."
                )

    def record(self, *, input_text: str, output_text: str) -> None:
        in_tok = estimate_tokens_rough(input_text)
        out_tok = estimate_tokens_rough(output_text)
        cost = (in_tok / 1000.0) * self._cost_in + (out_tok / 1000.0) * self._cost_out
        day = _today_key()
        with self._lock:
            b = self._bucket(day)
            b["requests"] += 1
            b["input_tokens"] += in_tok
            b["output_tokens"] += out_tok
            b["estimated_usd"] = round(b["estimated_usd"] + cost, 6)

    def snapshot(self) -> dict:
        day = _today_key()
        with self._lock:
            current = dict(self._bucket(day))
            return {
                "today": current,
                "total_days_tracked": len(self._days),
            }

    def reset(self) -> None:
        with self._lock:
            self._days.clear()


usage_monitor = AIUsageMonitor()
