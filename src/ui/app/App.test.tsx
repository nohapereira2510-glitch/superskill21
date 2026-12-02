// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

beforeEach(() => {
  // No network in tests: the ApiShoe falls back to the LocalShoe, as it does offline.
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline in tests")));
  localStorage.setItem("prefs.dealSpeed", "instant");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("App shell", () => {
  it("renders the four tabs and the disclaimer", () => {
    render(<App />);
    for (const name of ["Play", "Simulate", "Results", "Learn"]) {
      expect(screen.getAllByRole("tab", { name: new RegExp(name) }).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByText(/For learning and strategy testing only/).length).toBeGreaterThan(0);
  });

  it("shows the Results empty state with a call to action", async () => {
    render(<App initialTab="results" />);
    expect(await screen.findByText(/No results yet/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Run your first simulation" })).toBeTruthy();
  });
});

describe("Play", () => {
  it("falls back to the offline deck and deals a hand", async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByText("Offline deck").length).toBeGreaterThan(0));
    expect(screen.getByTestId("announcer")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add a 5-unit chip" }));
    expect(screen.getByText("Bet: 5 units")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByTestId("deal"));
    });
    await waitFor(() => {
      const roundOver = screen.queryByTestId("round-summary");
      const actions = screen.queryByRole("group", { name: "Actions" });
      const insurance = screen.queryByRole("group", { name: "Insurance" });
      expect(roundOver ?? actions ?? insurance).toBeTruthy();
    });
  });
});
