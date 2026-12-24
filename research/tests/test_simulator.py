import random
import unittest

from dynapin_research.simulator import (
    Condition,
    Observer,
    run_experiment,
    simulate_session,
    wilson_interval,
)


class SimulatorTests(unittest.TestCase):
    def test_screen_and_hand_observer_recovers_every_digit(self):
        result = simulate_session(
            Condition.PER_DIGIT_RANDOMIZED,
            Observer.SCREEN_AND_HAND,
            random.Random(7),
        )
        self.assertTrue(result.exact_recovery)
        self.assertEqual(result.correct_digits, result.pin_length)

    def test_movement_only_observer_maps_known_fixed_layout(self):
        result = simulate_session(
            Condition.FIXED,
            Observer.MOVEMENT_ONLY,
            random.Random(11),
        )
        self.assertTrue(result.exact_recovery)

    def test_experiment_is_reproducible(self):
        first = run_experiment(trials=25, seed=123)
        second = run_experiment(trials=25, seed=123)
        self.assertEqual(first, second)

    def test_invalid_trial_count_is_rejected(self):
        with self.assertRaises(ValueError):
            run_experiment(trials=0)

    def test_wilson_interval_contains_observed_rate(self):
        lower, upper = wilson_interval(25, 100)
        self.assertLessEqual(lower, 0.25)
        self.assertGreaterEqual(upper, 0.25)

    def test_wilson_interval_handles_zero_successes(self):
        lower, upper = wilson_interval(0, 100)
        self.assertEqual(lower, 0.0)
        self.assertGreater(upper, 0.0)

    def test_experiment_reports_chance_baselines_and_intervals(self):
        result = run_experiment(
            trials=20,
            seed=9,
            conditions=(Condition.FIXED,),
            observers=(Observer.SCREEN_ONLY,),
        )[0]
        self.assertAlmostEqual(result.chance_exact_recovery_rate, 0.0001)
        self.assertAlmostEqual(result.chance_per_digit_accuracy, 0.1)
        self.assertLessEqual(result.exact_recovery_ci95_lower, result.exact_recovery_rate)
        self.assertGreaterEqual(result.exact_recovery_ci95_upper, result.exact_recovery_rate)

    def test_wilson_interval_handles_all_successes(self):
        lower, upper = wilson_interval(100, 100)
        self.assertLess(lower, 1.0)
        self.assertEqual(upper, 1.0)


if __name__ == "__main__":
    unittest.main()
