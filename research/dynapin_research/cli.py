""""Command-line entry point for synthetic DynaPIN experiments."""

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

    metrics = run_experiment(trials=args.trials, seed=args.seed, pin_length=args.pin_length)
    payload = {
        "schema_version": "1.0",
        "experiment": "dynapin_synthetic_observer_baseline",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "seed": args.seed,
        "trials_per_cell": args.trials,
        "pin_length": args.pin_length,
        "synthetic_data_only": True,
        "interpretation_warning": (
            "Toy observer models for pipeline validation only; not empirical security evidence."
        ),
        "results": [item.to_dict() for item in metrics],
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, indent=2) + "\\n", encoding="utf-8")
    print(f"Wrote {len(metrics)} experiment cells to {args.output}")


if __name__ == "__main__":
    main()
