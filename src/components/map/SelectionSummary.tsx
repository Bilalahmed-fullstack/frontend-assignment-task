import React, { useMemo } from "react";
import { useVenue } from "../../store/VenueContext";
import type { Seat } from "../../types/venue";
import {
  PRICING_BY_TIER,
  DEFAULT_PRICE,
  MAX_SEATS_LIMIT,
} from "../../constants/venue";

export const SelectionSummary: React.FC = () => {
  const { selectedSeats, subtotal, clearSelection, toggleSeat } = useVenue();
  // Memoize the formatted seats to avoid calculations during render
  const formattedSeats = useMemo(() => {
    return selectedSeats.map((seat) => ({
      ...seat,
      formattedPrice: `$${PRICING_BY_TIER[seat.priceTier] || DEFAULT_PRICE}`,
    }));
  }, [selectedSeats]);

  return (
    <div className="selection-summary open">
      <div className="summary-header">
        <h3>
          Selected Seats ({selectedSeats.length}/{MAX_SEATS_LIMIT})
        </h3>
        {selectedSeats.length > 0 && (
          <button
            className="btn-clear"
            onClick={(e) => {
              e.stopPropagation();
              clearSelection();
            }}
          >
            Clear All
          </button>
        )}
      </div>

      <div className="selected-list">
        {selectedSeats.length === 0 ? (
          <div className="empty-state">
            <p>No seats selected yet</p>
            <span>Choose your spots from the map to continue.</span>
          </div>
        ) : (
          formattedSeats.map((seat) => (
            <div key={seat.id} className="selected-item">
              <div className="item-info">
                <span className="item-id">{seat.id}</span>
                <span className="item-price">
                  Tier {seat.priceTier} - {seat.formattedPrice}
                </span>
              </div>
              <button
                className="btn-remove"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSeat(seat as Seat);
                }}
                aria-label={`Remove seat ${seat.id}`}
              >
                &times;
              </button>
            </div>
          ))
        )}
      </div>

      <div className="summary-footer">
        <div className="total-row">
          <span>Subtotal</span>
          <span className="total-amount">${subtotal}</span>
        </div>
        <button className="btn-checkout" disabled={selectedSeats.length === 0}>
          Checkout
        </button>
      </div>
    </div>
  );
};
