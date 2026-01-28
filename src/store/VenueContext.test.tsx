import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { VenueProvider, useVenue } from "./VenueContext";
import * as venueApi from "../api/venue";
import React from "react";

// Mock the API
vi.mock("../api/venue", () => ({
  fetchVenue: vi.fn(),
}));

const mockVenue = {
  venueId: "arena-01",
  name: "Test Arena",
  map: { width: 1000, height: 1000 },
  sections: [
    {
      id: "section-A",
      label: "Section A",
      transform: { x: 0, y: 0, scale: 1 },
      rows: [
        {
          index: 1,
          id: "row-1",
          seats: [
            {
              id: "A-1-01",
              col: 1,
              x: 100,
              y: 100,
              status: "available",
              priceTier: 1,
            },
            {
              id: "A-1-02",
              col: 2,
              x: 120,
              y: 100,
              status: "sold",
              priceTier: 1,
            },
          ] as any[],
        },
      ],
    },
  ],
};

describe("VenueContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    (venueApi.fetchVenue as any).mockResolvedValue(mockVenue);
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <VenueProvider>{children}</VenueProvider>
  );

  it("loads venue data on mount", async () => {
    const { result } = renderHook(() => useVenue(), { wrapper });

    // Wait for effect to run
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.venue).toEqual(mockVenue);
    expect(result.current.loading).toBe(false);
  });

  it("toggles seat selection", async () => {
    const { result } = renderHook(() => useVenue(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const seat = mockVenue.sections[0].rows[0].seats[0];

    act(() => {
      result.current.toggleSeat(seat);
    });

    expect(result.current.selectedSeats).toHaveLength(1);
    expect(result.current.selectedSeats[0].id).toBe("A-1-01");

    act(() => {
      result.current.toggleSeat(seat);
    });

    expect(result.current.selectedSeats).toHaveLength(0);
  });

  it("prevents selecting sold seats", async () => {
    const { result } = renderHook(() => useVenue(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const soldSeat = mockVenue.sections[0].rows[0].seats[1];

    act(() => {
      result.current.toggleSeat(soldSeat);
    });

    expect(result.current.selectedSeats).toHaveLength(0);
  });

  it("calculates subtotal correctly", async () => {
    const { result } = renderHook(() => useVenue(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    const seat = mockVenue.sections[0].rows[0].seats[0];

    act(() => {
      result.current.toggleSeat(seat);
    });

    // Tier 1 price is 100
    expect(result.current.subtotal).toBe(100);
  });

  it("respects MAX_SEATS limit", async () => {
    // Modify mock to have more seats
    const manySeats: any[] = Array.from({ length: 10 }, (_, i) => ({
      id: `S-${i}`,
      col: i + 1,
      x: i * 10,
      y: 0,
      status: "available",
      priceTier: 1,
    }));

    (venueApi.fetchVenue as any).mockResolvedValue({
      ...mockVenue,
      sections: [
        {
          id: "S",
          label: "S",
          transform: { x: 0, y: 0, scale: 1 },
          rows: [{ index: 1, id: "R", seats: manySeats }],
        },
      ],
    });

    const { result } = renderHook(() => useVenue(), { wrapper });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    act(() => {
      manySeats.forEach((seat) => {
        result.current.toggleSeat(seat);
      });
    });

    // Default MAX_SEATS is 8
    expect(result.current.selectedSeats).toHaveLength(8);
    expect(window.alert).toHaveBeenCalled();
  });
});
