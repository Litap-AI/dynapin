import type { PointerEvent } from "react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { shuffleDifferent, shuffleDigits } from "../core/random";
import { randomInterval } from "../core/scheduler";

export interface DynaPINProps {
  pinLength?: number;
  minIntervalMs?: number;
  maxIntervalMs?: number;
  onSubmit: (pin: string) => void | Promise<void>;
  onSessionInterrupted?: () => void;
}

export default function DynaPIN({
  pinLength = 4,
  minIntervalMs = 1500,
  maxIntervalMs = 3500,
  onSubmit,
  onSessionInterrupted,
}: DynaPINProps) {
  const [layout, setLayout] = useState<string[]>(() => shuffleDigits());
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState("Enter your PIN");
  const [busy, setBusy] = useState(false);
  const [scheduleTick, setScheduleTick] = useState(0);

  const pinRef = useRef("");
  const busyRef = useRef(false);
  const pointerDownRef = useRef(false);
  const submittedRef = useRef(false);
  const mountedRef = useRef(true);

  const updatePin = useCallback((next: string) => {
    pinRef.current = next;
    setPin(next);
  }, []);

  const clearPin = useCallback(() => {
    pinRef.current = "";
    setPin("");
  }, []);

  const reshuffle = useCallback(() => {
    setLayout((previous) => shuffleDifferent(previous));
  }, []);

  // The timer is re-created after every scheduled event or interaction.
  // If a pointer is down when it fires, it reschedules rather than shuffling.
  useEffect(() => {
    if (busy || submittedRef.current) return;

    const delay = randomInterval({ minIntervalMs, maxIntervalMs });
    const timer = window.setTimeout(() => {
      if (pointerDownRef.current) {
        setScheduleTick((tick) => tick + 1);
        return;
      }
      reshuffle();
      setScheduleTick((tick) => tick + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [scheduleTick, minIntervalMs, maxIntervalMs, busy, reshuffle]);

  // Clear any in-memory PIN when the component is removed.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      pinRef.current = "";
      pointerDownRef.current = false;
      submittedRef.current = false;
    };
  }, []);

  const interruptSession = useCallback(() => {
    if (busyRef.current) return;
    clearPin();
    pointerDownRef.current = false;
    submittedRef.current = false;
    setStatus("Session interrupted. Enter your PIN again.");
    reshuffle();
    setScheduleTick((tick) => tick + 1);
    onSessionInterrupted?.();
  }, [clearPin, onSessionInterrupted, reshuffle]);

  // Treat backgrounding or losing the window as an interrupted PIN session.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") interruptSession();
    };
    const handleBlur = () => interruptSession();

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [interruptSession]);

  const enterDigit = (digit: string) => {
    if (busyRef.current || submittedRef.current || pinRef.current.length >= pinLength) return;

    const next = pinRef.current + digit;
    updatePin(next);

    if (next.length === pinLength) {
      submittedRef.current = true;
      setStatus("PIN ready. Select Verify to continue.");
    }
    setScheduleTick((tick) => tick + 1);
  };

  const deleteDigit = () => {
    if (busyRef.current || submittedRef.current) return;
    updatePin(pinRef.current.slice(0, -1));
    setScheduleTick((tick) => tick + 1);
  };

  const reset = () => {
    if (busyRef.current) return;
    clearPin();
    submittedRef.current = false;
    pointerDownRef.current = false;
    setStatus("Enter your PIN");
    reshuffle();
    setScheduleTick((tick) => tick + 1);
  };

  const submit = async () => {
    if (pinRef.current.length !== pinLength || busyRef.current) return;

    busyRef.current = true;
    submittedRef.current = true;
    setBusy(true);
    setStatus("Submitting to the configured demo callback…");

    const submittedPin = pinRef.current;
    try {
      await onSubmit(submittedPin);
      if (mountedRef.current) setStatus("Callback completed. Authentication is not verified by this demo.");
    } catch {
      if (mountedRef.current) setStatus("Callback failed. The PIN has been cleared.");
    } finally {
      // Clear immediately after the callback resolves or rejects.
      pinRef.current = "";
      if (mountedRef.current) {
        setPin("");
        submittedRef.current = false;
        busyRef.current = false;
        setBusy(false);
        reshuffle();
        setScheduleTick((tick) => tick + 1);
      }
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    pointerDownRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerEnd = () => {
    pointerDownRef.current = false;
  };

  return (
    <section className="dynapin" aria-labelledby="dynapin-title">
      <div className="eyebrow">DYNAMIC POSITIONAL AUTHENTICATION</div>
      <h1 id="dynapin-title">DynaPIN</h1>
      <p className="intro">Security-first randomized keypad research prototype.</p>

      <div className="status" role="status" aria-live="polite">{status}</div>

      <div
        className="pin-display"
        aria-label={`${pin.length} of ${pinLength} digits entered`}
      >
        {Array.from({ length: pinLength }, (_, index) => (
          <span className={index < pin.length ? "pin-dot filled" : "pin-dot"} key={index}>
            {index < pin.length ? "●" : "○"}
          </span>
        ))}
      </div>

      <div className="keypad" aria-label="Randomized numeric keypad">
        {layout.map((digit) => (
          <button
            className="key"
            key={digit}
            type="button"
            disabled={busy || submittedRef.current}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={handlePointerEnd}
            onClick={() => {
              pointerDownRef.current = false;
              enterDigit(digit);
            }}
            aria-label={`Enter digit ${digit}`}
          >
            {digit}
          </button>
        ))}
      </div>

      <div className="actions">
        <button className="secondary" type="button" onClick={deleteDigit} disabled={busy || submittedRef.current}>
          Delete
        </button>
        <button className="secondary" type="button" onClick={reset} disabled={busy}>
          Reset
        </button>
      </div>

      <button
        className="verify"
        type="button"
        disabled={pin.length !== pinLength || busy}
        onClick={submit}
      >
        {busy ? "Working…" : "Verify PIN"}
      </button>

      <p className="disclaimer">
        Research demo only. Never enter a real PIN. This interface does not authenticate users.
      </p>
    </section>
  );
}