"""Command-line entry point for synthetic DynaPIN experiments."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from .simulator import run_experiment


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Run synthetic DynaPIN observer experiments.")
    parser.add_argument("--trials", type=int, default=1000, help="Trials per condition/observer cell.")
    parser.add_argument("--seed", type=int, default=42, help="Deterministic random seed.")
    parser.add_argument("--pin-length", type=int, default=4, help="Synthetic PIN length.")
    parser.add_argument(
        "--partial-knowledge-fraction",
        type=float,
        default=0.5,
        help="Fraction of keypad positions known to the partial-knowledge observer (0..1).",
    )
    parser.add_argument(
        "--touch-accuracy",
        type=float,
        default=0.8,
        help="Probability that the noisy observer identifies the touched position (0..1).",
    )
    parser.add_argument(
        "--label-read-accuracy",
        type=float,
        default=0.5,
        help="Probability that the adaptive observer reads a touched key label (0..1).",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("results/baseline.json"),
        help="Output JSON path (relative to the current directory).",
    )
    return parser


def main() -> None:
    args = build_parser().parse_args()
    if args.pin_length < 1:
        raise SystemExit("--pin-length must be at least 1")
    if args.trials < 1:
        raise SystemExit("--trials must be at least 1")

    parameters = (
        args.partial_knowledge_fraction,
        args.touch_accuracy,
        args.label_read_accuracy,
    )
    if any(not 0 <= value <= 1 for value in parameters):
        raise SystemExit("observer accuracy and knowledge parameters must be between 0 and 1")

    metrics = run_experiment(
        trials=args.trials,
        seed=args.seed,
        pin_length=args.pin_length,
        partial_knowledge_fraction=args.partial_knowledge_fraction,
        touch_accuracy=args.touch_accuracy,
        label_read_accuracy=args.label_read_accuracy,
    )
    payload = {
        "schema_version": "1.1",
        "experiment": "dynapin_adaptive_observer_synthetic",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "seed": args.seed,
        "trials_per_cell": args.trials,
        "pin_length": args.pin_length,
        "observer_parameters": {
            "partial_knowledge_fraction": args.partial_knowledge_fraction,
            "touch_accuracy": args.touch_accuracy,
            "label_read_accuracy": args.label_read_accuracy,
        },
        "synthetic_data_only": True,
        "interpretation_warning": (
            "Parameterized toy observer models for research pipeline validation only; "
            "not empirical security evidence."
        ),
        "results": [item.to_dict() for item in metrics],
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(metrics)} experiment cells to {args.output}")


if __name__ == "__main__":
    main()
