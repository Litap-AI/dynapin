import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DynaPIN from "./DynaPIN";

describe("DynaPIN", () => {
  it("collects the configured number of digits and calls the submit callback", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<DynaPIN pinLength={4} minIntervalMs={5000} maxIntervalMs={5000} onSubmit={onSubmit} />);

    for (const digit of ["1", "2", "3", "4"]) {
      fireEvent.click(screen.getByRole("button", { name: `Enter digit ${digit}` }));
    }

    fireEvent.click(screen.getByRole("button", { name: "Verify PIN" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("1234"));
    await waitFor(() => expect(screen.getByLabelText("0 of 4 digits entered")).toBeInTheDocument());
  });

  it("deletes the last digit", () => {
    render(<DynaPIN pinLength={4} minIntervalMs={5000} maxIntervalMs={5000} onSubmit={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Enter digit 7" }));
    expect(screen.getByLabelText("1 of 4 digits entered")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByLabelText("0 of 4 digits entered")).toBeInTheDocument();
  });

  it("clears the PIN when the window loses focus", () => {
    render(<DynaPIN pinLength={4} minIntervalMs={5000} maxIntervalMs={5000} onSubmit={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Enter digit 7" }));
    fireEvent.blur(window);
    expect(screen.getByLabelText("0 of 4 digits entered")).toBeInTheDocument();
  });

  it("clears the PIN when the callback rejects", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("demo failure"));
    render(<DynaPIN pinLength={1} minIntervalMs={5000} maxIntervalMs={5000} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Enter digit 8" }));
    fireEvent.click(screen.getByRole("button", { name: "Verify PIN" }));
    await waitFor(() => expect(screen.getByLabelText("0 of 1 digits entered")).toBeInTheDocument());
    expect(screen.getByText("Callback failed. The PIN has been cleared.")).toBeInTheDocument();
  });
});