import random
import unittest

from dynapin_research.simulator import Condition, Observer, run_experiment, simulate_session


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


if __name__ == "__main__":
    unittest.main()
