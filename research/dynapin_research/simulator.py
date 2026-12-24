"""Transparent synthetic keypad and observer simulation.

The observer models are intentionally simplified baselines. They are not
computer-vision models and must not be interpreted as empirical security
measurements.
"""

from __future__ import annotations

import random
from dataclasses import asdict, dataclass
from enum import StrEnum
from typing import Iterable


DIGITS = tuple("0123456789")


class Condition(StrEnum):
    FIXED = "A_fixed"
    SESSION_RANDOMIZED = "B_session_randomized"
    INTERVAL_RANDOMIZED = "C_interval_randomized"
    PER_DIGIT_RANDOMIZED = "D_per_digit_randomized"


class Observer(StrEnum):
    MOVEMENT_ONLY = "movement_only"
    SCREEN_ONLY = "screen_only"
    SCREEN_AND_HAND = "screen_and_hand"


@dataclass(frozen=True)
class SessionMetrics:
    condition: str
    observer: str
    exact_recovery: bool
    correct_digits: int
    pin_length: int
    duration_ms: int

    @property
    def digit_accuracy(self) -> float:
        return self.correct_digits / self.pin_length


@dataclass(frozen=True)
class AggregateMetrics:
    condition: str
    observer: str
    trials: int
    exact_recovery_rate: float
    per_digit_accuracy: float
    mean_entry_duration_ms: float

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


def _shuffled_layout(rng: random.Random) -> list[str]:
    layout = list(DIGITS)
    rng.shuffle(layout)
    return layout


def simulate_session(
    condition: Condition,
    observer: Observer,
    rng: random.Random,
    *,
    pin_length: int = 4,
    min_interval_ms: int = 700,
    max_interval_ms: int = 1800,
    reshuffle_threshold_ms: int = 2500,
) -> SessionMetrics:
    """Simulate one synthetic entry and one simplified observer.

    For C, a new layout is generated when accumulated simulated time since
    the previous shuffle reaches the configured threshold. For D, the layout
    changes immediately after every accepted digit.
    """
    if pin_length < 1:
        raise ValueError("pin_length must be at least 1")
    if min_interval_ms < 1 or max_interval_ms < min_interval_ms:
        raise ValueError("invalid entry interval bounds")
    if reshuffle_threshold_ms < 1:
        raise ValueError("reshuffle_threshold_ms must be positive")

    pin = [rng.choice(DIGITS) for _ in range(pin_length)]
    layout = list(DIGITS) if condition is Condition.FIXED else _shuffled_layout(rng)
    elapsed_since_shuffle = 0
    duration_ms = 0
    correct_digits = 0
    predicted: list[str] = []

    for digit in pin:
        gap_ms = rng.randint(min_interval_ms, max_interval_ms)
        duration_ms += gap_ms
        elapsed_since_shuffle += gap_ms

        if (
            condition is Condition.INTERVAL_RANDOMIZED
            and elapsed_since_shuffle >= reshuffle_threshold_ms
        ):
            layout = _shuffled_layout(rng)
            elapsed_since_shuffle = 0

        touched_position = layout.index(digit)

        if observer is Observer.SCREEN_AND_HAND:
            guess = layout[touched_position]
        elif observer is Observer.MOVEMENT_ONLY:
            # The conventional fixed layout is assumed public and known.
            # A shuffled mapping is hidden from this observer in this toy model.
            guess = DIGITS[touched_position] if condition is Condition.FIXED else rng.choice(DIGITS)
        else:
            # Seeing labels without the selected touch location does not reveal
            # which key was pressed in this deliberately simple baseline.
            guess = rng.choice(DIGITS)

        predicted.append(guess)
        if guess == digit:
            correct_digits += 1

        if condition is Condition.PER_DIGIT_RANDOMIZED:
            layout = _shuffled_layout(rng)
            elapsed_since_shuffle = 0

    return SessionMetrics(
        condition=condition.value,
        observer=observer.value,
        exact_recovery=predicted == pin,
        correct_digits=correct_digits,
        pin_length=pin_length,
        duration_ms=duration_ms,
    )


def run_experiment(
    *,
    trials: int = 1000,
    seed: int = 42,
    pin_length: int = 4,
    conditions: Iterable[Condition] = tuple(Condition),
    observers: Iterable[Observer] = tuple(Observer),
) -> list[AggregateMetrics]:
    """Run a reproducible grid of synthetic condition/observer trials."""
    if trials < 1:
        raise ValueError("trials must be at least 1")

    results: list[AggregateMetrics] = []
    for condition_index, condition in enumerate(conditions):
        for observer_index, observer in enumerate(observers):
            # Independent deterministic stream for each experimental cell.
            rng = random.Random(seed + condition_index * 10_000 + observer_index * 1_000)
            sessions = [
                simulate_session(condition, observer, rng, pin_length=pin_length)
                for _ in range(trials)
            ]
            total_digits = sum(item.correct_digits for item in sessions)
            results.append(
                AggregateMetrics(
                    condition=condition.value,
                    observer=observer.value,
                    trials=trials,
                    exact_recovery_rate=sum(item.exact_recovery for item in sessions) / trials,
                    per_digit_accuracy=total_digits / (trials * pin_length),
                    mean_entry_duration_ms=sum(item.duration_ms for item in sessions) / trials,
                )
            )
    return results
