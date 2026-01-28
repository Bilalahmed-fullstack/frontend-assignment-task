import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import type { Venue, Seat, VenueContextType } from "../types/venue";
import { fetchVenue } from "../api/venue";
import {
  PRICING_BY_TIER,
  DEFAULT_PRICE,
  MAX_SEATS_LIMIT,
  STORAGE_KEY,
} from "../constants/venue";

const VenueContext = createContext<VenueContextType | undefined>(undefined);

export const VenueProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pinnedSeat, setPinnedSeat] = useState<Seat | null>(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const ids = JSON.parse(stored);
        return Array.isArray(ids) ? ids : [];
      } catch (e) {
        console.error("Failed to parse stored selection", e);
      }
    }
    return [];
  });

  // Load venue data
  useEffect(() => {
    const loadVenue = async () => {
      try {
        setLoading(true);
        const data = await fetchVenue();
        setVenue(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred",
        );
      } finally {
        setLoading(false);
      }
    };
    loadVenue();
  }, []);

  // Persist TO localStorage whenever selection changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeatIds));
  }, [selectedSeatIds]);

  // Flatten seats for easier lookup
  const allSeats = useMemo(() => {
    if (!venue) return new Map<string, Seat>();
    const map = new Map<string, Seat>();
    venue.sections.forEach((section) => {
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          map.set(seat.id, seat);
        });
      });
    });
    return map;
  }, [venue]);

  const selectedSeats = useMemo(() => {
    return selectedSeatIds
      .map((id) => allSeats.get(id))
      .filter((seat): seat is Seat => !!seat);
  }, [selectedSeatIds, allSeats]);

  const subtotal = useMemo(() => {
    return selectedSeats.reduce(
      (sum, seat) => sum + (PRICING_BY_TIER[seat.priceTier] || DEFAULT_PRICE),
      0,
    );
  }, [selectedSeats]);

  const toggleSeat = useCallback((seat: Seat) => {
    if (seat.status !== "available") return;

    setSelectedSeatIds((prev) => {
      const isSelected = prev.includes(seat.id);
      if (isSelected) {
        return prev.filter((id) => id !== seat.id);
      } else {
        if (prev.length >= MAX_SEATS_LIMIT) {
          alert(`You can only select up to ${MAX_SEATS_LIMIT} seats.`);
          return prev;
        }
        return [...prev, seat.id];
      }
    });

    setPinnedSeat(seat);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedSeatIds([]);
    setPinnedSeat(null);
  }, []);

  const value = {
    venue,
    loading,
    error,
    selectedSeats,
    toggleSeat,
    clearSelection,
    subtotal,
    pinnedSeat,
    setPinnedSeat,
  };

  return (
    <VenueContext.Provider value={value}>{children}</VenueContext.Provider>
  );
};

export const useVenue = () => {
  const context = useContext(VenueContext);
  if (context === undefined) {
    throw new Error("useVenue must be used within a VenueProvider");
  }
  return context;
};
