"""Synthetic keypad and observer models for DynaPIN research.

These transparent models are hypothesis-testing tools, not validated
computer-vision systems or empirical security measurements. All inputs are
synthetic. Confidence intervals describe simulation sampling uncertainty only.
"""

from __future__ import annotations

import random
from dataclasses import asdict, dataclass
from enum import StrEnum
from typing import Iterable


DIGITS = tuple("0123456789")
WILSON_Z_95 = 1.959963984540054


class Condition(StrEnum):
    FIXED = "A_fixed"
    SESSION_RANDOMIZED = "B_session_randomized"
    INTERVAL_RANDOMIZED = "C_interval_randomized"
    PER_DIGIT_RANDOMIZED = "D_per_digit_randomized"


class Observer(StrEnum):
    MAPPING_AWARE = "mapping_aware"
    MAPPING_BLIND = "mapping_blind"
    PARTIAL_KNOWLEDGE = "partial_knowledge"
    NOISY_TOUCH = "noisy_touch"
    ADAPTIVE = "adaptive"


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
    exact_recovery_ci95_lower: float
    exact_recovery_ci95_upper: float
    chance_exact_recovery_rate: float
    per_digit_accuracy: float
    per_digit_accuracy_ci95_lower: float
    per_digit_accuracy_ci95_upper: float
    chance_per_digit_accuracy: float
    mean_entry_duration_ms: float

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


def wilson_interval(successes: int, total: int, z: float = WILSON_Z_95) -> tuple[float, float]:
    """Return a two-sided Wilson score interval for a binomial proportion."""
    if total < 1:
        raise ValueError("total must be at least 1")
    if successes < 0 or successes > total:
        raise ValueError("successes must be between 0 and total")
    if z <= 0:
        raise ValueError("z must be positive")
    proportion = successes / total
    z_squared = z * z
    denominator = 1 + z_squared / total
    centre = (proportion + z_squared / (2 * total)) / denominator
    margin = (
        z
        * ((proportion * (1 - proportion) / total + z_squared / (4 * total * total)) ** 0.5)
        / denominator
    )
    lower = 0.0 if successes == 0 else max(0.0, centre - margin)
    upper = 1.0 if successes == total else min(1.0, centre + margin)
    return lower, upper


def _shuffled_layout(rng: random.Random) -> list[str]:
    layout = list(DIGITS)
    rng.shuffle(layout)
    return layout


def _known_mapping(
    layout: list[str], rng: random.Random, fraction: float
) -> dict[int, str]:
    count = round(len(layout) * fraction)
    positions = rng.sample(range(len(layout)), count)
    return {position: layout[position] for position in positions}


def _guess_digit(
    observer: Observer,
    layout: list[str],
    touched_position: int,
    rng: random.Random,
    *,
    known_mapping: dict[int, str],
    learned_mapping: dict[int, str],
    partial_knowledge_fraction: float,
    touch_accuracy: float,
    label_read_accuracy: float,
) -> str:
    if observer is Observer.MAPPING_AWARE:
        return layout[touched_position]

    if observer is Observer.MAPPING_BLIND:
        # Uses the conventional keypad mapping regardless of the live layout.
        return DIGITS[touched_position]

    if observer is Observer.PARTIAL_KNOWLEDGE:
        if touched_position in known_mapping:
            return known_mapping[touched_position]
        unknown_digits = [digit for digit in DIGITS if digit not in known_mapping.values()]
        return rng.choice(unknown_digits)

    if observer is Observer.NOISY_TOUCH:
        observed_position = touched_position
        if rng.random() >= touch_accuracy:
            alternatives = [position for position in range(len(layout)) if position != touched_position]
            observed_position = rng.choice(alternatives)
        return layout[observed_position]

    if observer is Observer.ADAPTIVE:
        # The observer can sometimes read the displayed label at the touched
        # location. Successful reads are cached until the layout changes.
        if touched_position in learned_mapping:
            return learned_mapping[touched_position]
        if rng.random() < label_read_accuracy:
            learned_mapping[touched_position] = layout[touched_position]
            return layout[touched_position]
        return rng.choice(DIGITS)

    raise ValueError(f"Unsupported observer: {observer}")


def simulate_session(
    condition: Condition,
    observer: Observer,
    rng: random.Random,
    *,
    pin_length: int = 4,
    min_interval_ms: int = 700,
    max_interval_ms: int = 1800,
    reshuffle_threshold_ms: int = 2500,
    partial_knowledge_fraction: float = 0.5,
    touch_accuracy: float = 0.8,
    label_read_accuracy: float = 0.5,
) -> SessionMetrics:
    """Simulate one synthetic PIN entry under a declared observer model.

    B retains one shuffled layout for the session. C reshuffles when elapsed
    simulated time reaches the threshold. D reshuffles after each accepted
    digit. Observer mapping knowledge is reset whenever the layout changes.
    """
    if pin_length < 1:
        raise ValueError("pin_length must be at least 1")
    if min_interval_ms < 1 or max_interval_ms < min_interval_ms:
        raise ValueError("invalid entry interval bounds")
    if reshuffle_threshold_ms < 1:
        raise ValueError("reshuffle_threshold_ms must be positive")
    for name, value in (
        ("partial_knowledge_fraction", partial_knowledge_fraction),
        ("touch_accuracy", touch_accuracy),
        ("label_read_accuracy", label_read_accuracy),
    ):
        if not 0 <= value <= 1:
            raise ValueError(f"{name} must be between 0 and 1")

    pin = [rng.choice(DIGITS) for _ in range(pin_length)]
    layout = list(DIGITS) if condition is Condition.FIXED else _shuffled_layout(rng)
    elapsed_since_shuffle = 0
    duration_ms = 0
    correct_digits = 0
    predicted: list[str] = []
    known_mapping = _known_mapping(layout, rng, partial_knowledge_fraction)
    learned_mapping: dict[int, str] = {}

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
            known_mapping = _known_mapping(layout, rng, partial_knowledge_fraction)
            learned_mapping.clear()

        touched_position = layout.index(digit)
        guess = _guess_digit(
            observer,
            layout,
            touched_position,
            rng,
            known_mapping=known_mapping,
            learned_mapping=learned_mapping,
            partial_knowledge_fraction=partial_knowledge_fraction,
            touch_accuracy=touch_accuracy,
            label_read_accuracy=label_read_accuracy,
        )
        predicted.append(guess)
        if guess == digit:
            correct_digits += 1

        if condition is Condition.PER_DIGIT_RANDOMIZED:
            layout = _shuffled_layout(rng)
            elapsed_since_shuffle = 0
            known_mapping = _known_mapping(layout, rng, partial_knowledge_fraction)
            learned_mapping.clear()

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
    partial_knowledge_fraction: float = 0.5,
    touch_accuracy: float = 0.8,
    label_read_accuracy: float = 0.5,
) -> list[AggregateMetrics]:
    """Run a reproducible condition/observer grid of synthetic trials."""
    if trials < 1:
        raise ValueError("trials must be at least 1")
    if pin_length < 1:
        raise ValueError("pin_length must be at least 1")

    results: list[AggregateMetrics] = []
    for condition_index, condition in enumerate(conditions):
        for observer_index, observer in enumerate(observers):
            rng = random.Random(seed + condition_index * 10_000 + observer_index * 1_000)
            sessions = [
                simulate_session(
                    condition,
                    observer,
                    rng,
                    pin_length=pin_length,
                    partial_knowledge_fraction=partial_knowledge_fraction,
                    touch_accuracy=touch_accuracy,
                    label_read_accuracy=label_read_accuracy,
                )
                for _ in range(trials)
            ]
            exact_successes = sum(item.exact_recovery for item in sessions)
            total_digits = sum(item.correct_digits for item in sessions)
            total_digit_observations = trials * pin_length
            exact_lower, exact_upper = wilson_interval(exact_successes, trials)
            digit_lower, digit_upper = wilson_interval(total_digits, total_digit_observations)
            results.append(
                AggregateMetrics(
                    condition=condition.value,
                    observer=observer.value,
                    trials=trials,
                    exact_recovery_rate=exact_successes / trials,
                    exact_recovery_ci95_lower=exact_lower,
                    exact_recovery_ci95_upper=exact_upper,
                    chance_exact_recovery_rate=(1 / len(DIGITS)) ** pin_length,
                    per_digit_accuracy=total_digits / total_digit_observations,
                    per_digit_accuracy_ci95_lower=digit_lower,
                    per_digit_accuracy_ci95_upper=digit_upper,
                    chance_per_digit_accuracy=1 / len(DIGITS),
                    mean_entry_duration_ms=sum(item.duration_ms for item in sessions) / trials,
                )
            )
    return results
