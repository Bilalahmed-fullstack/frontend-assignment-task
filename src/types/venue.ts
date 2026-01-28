export type SeatStatus = "available" | "reserved" | "sold" | "held";

export interface Seat {
  id: string;
  col: number;
  x: number;
  y: number;
  priceTier: number;
  status: SeatStatus;
}

export interface Row {
  index: number;
  seats: Seat[];
}

export interface Section {
  id: string;
  label: string;
  transform: {
    x: number;
    y: number;
    scale: number;
  };
  rows: Row[];
}

export interface Venue {
  venueId: string;
  name: string;
  map: {
    width: number;
    height: number;
  };
  sections: Section[];
}

export interface SelectionState {
  selectedSeatIds: string[];
  subtotal: number;
}

export interface SeatCanvasProps {
  venue: Venue;
  onSeatClick: (seat: Seat) => void;
  hoveredSeatId: string | null;
  setHoveredSeatId: (id: string | null) => void;
}

export interface VenueContextType {
  venue: Venue | null;
  loading: boolean;
  error: string | null;
  selectedSeats: Seat[];
  toggleSeat: (seat: Seat) => void;
  clearSelection: () => void;
  subtotal: number;
  pinnedSeat: Seat | null;
  setPinnedSeat: (seat: Seat | null) => void;
}
