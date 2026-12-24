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
    def test_mapping_aware_observer_recovers_every_digit(self):
        for condition in Condition:
            result = simulate_session(condition, Observer.MAPPING_AWARE, random.Random(7))
            self.assertTrue(result.exact_recovery)
            self.assertEqual(result.correct_digits, result.pin_length)

    def test_mapping_blind_observer_maps_known_fixed_layout(self):
        result = simulate_session(
            Condition.FIXED,
            Observer.MAPPING_BLIND,
            random.Random(11),
        )
        self.assertTrue(result.exact_recovery)

    def test_partial_knowledge_is_exact_when_fraction_is_one(self):
        result = simulate_session(
            Condition.SESSION_RANDOMIZED,
            Observer.PARTIAL_KNOWLEDGE,
            random.Random(12),
            partial_knowledge_fraction=1.0,
        )
        self.assertTrue(result.exact_recovery)

    def test_noisy_touch_is_exact_when_observation_is_perfect(self):
        result = simulate_session(
            Condition.SESSION_RANDOMIZED,
            Observer.NOISY_TOUCH,
            random.Random(13),
            touch_accuracy=1.0,
        )
        self.assertTrue(result.exact_recovery)

    def test_adaptive_observer_learns_when_label_reading_is_perfect(self):
        result = simulate_session(
            Condition.SESSION_RANDOMIZED,
            Observer.ADAPTIVE,
            random.Random(14),
            label_read_accuracy=1.0,
        )
        self.assertTrue(result.exact_recovery)

    def test_experiment_is_reproducible(self):
        first = run_experiment(trials=25, seed=123)
        second = run_experiment(trials=25, seed=123)
        self.assertEqual(first, second)

    def test_invalid_trial_count_is_rejected(self):
        with self.assertRaises(ValueError):
            run_experiment(trials=0)

    def test_invalid_observer_parameters_are_rejected(self):
        with self.assertRaises(ValueError):
            simulate_session(
                Condition.FIXED,
                Observer.ADAPTIVE,
                random.Random(1),
                label_read_accuracy=1.1,
            )

    def test_wilson_interval_contains_observed_rate(self):
        lower, upper = wilson_interval(25, 100)
        self.assertLessEqual(lower, 0.25)
        self.assertGreaterEqual(upper, 0.25)

    def test_wilson_interval_handles_zero_successes(self):
        lower, upper = wilson_interval(0, 100)
        self.assertEqual(lower, 0.0)
        self.assertGreater(upper, 0.0)

    def test_wilson_interval_handles_all_successes(self):
        lower, upper = wilson_interval(100, 100)
        self.assertLess(lower, 1.0)
        self.assertEqual(upper, 1.0)

    def test_experiment_reports_chance_baselines_and_intervals(self):
        result = run_experiment(
            trials=20,
            seed=9,
            conditions=(Condition.FIXED,),
            observers=(Observer.MAPPING_BLIND,),
        )[0]
        self.assertAlmostEqual(result.chance_exact_recovery_rate, 0.0001)
        self.assertAlmostEqual(result.chance_per_digit_accuracy, 0.1)
        self.assertLessEqual(result.exact_recovery_ci95_lower, result.exact_recovery_rate)
        self.assertGreaterEqual(result.exact_recovery_ci95_upper, result.exact_recovery_rate)

    def test_full_grid_contains_twenty_cells(self):
        self.assertEqual(len(run_experiment(trials=1)), 20)


if __name__ == "__main__":
    unittest.main()
