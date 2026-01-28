import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import {
  TransformWrapper,
  TransformComponent,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { useVenue } from "../../store/VenueContext";
import { SeatCanvas } from "./SeatCanvas";
import type { Seat } from "../../types/venue";
import {
  INITIAL_SCALE,
  MIN_SCALE,
  MAX_SCALE,
  MOVE_STEP_BASE,
  SR_LIMIT,
} from "../../constants/map";

export const SeatingMap: React.FC = () => {
  const { venue, loading, error, toggleSeat, pinnedSeat, setPinnedSeat } =
    useVenue();
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const transformRef = useRef<ReactZoomPanPinchRef>(null);
  const [visibleSeats, setVisibleSeats] = useState<Seat[]>([]);

  const updateVisibleSeats = useCallback(() => {
    if (!transformRef.current || !venue) return;
    const { state, instance } = transformRef.current;
    if (!state) return;
    const wrapper = instance.wrapperComponent;
    if (!wrapper) return;

    const rect = wrapper.getBoundingClientRect();
    const { scale, positionX, positionY } = state;

    // Calculate world bounds with some padding
    const viewLeft = -positionX / scale - 50;
    const viewTop = -positionY / scale - 50;
    const viewRight = (rect.width - positionX) / scale + 50;
    const viewBottom = (rect.height - positionY) / scale + 50;

    const visible: Seat[] = [];
    venue.sections.forEach((section) => {
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          if (
            seat.x >= viewLeft &&
            seat.x <= viewRight &&
            seat.y >= viewTop &&
            seat.y <= viewBottom
          ) {
            visible.push(seat);
          }
        });
      });
    });
    setVisibleSeats(visible.slice(0, SR_LIMIT));
  }, [venue]);

  useEffect(() => {
    updateVisibleSeats();
  }, [updateVisibleSeats]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!transformRef.current) return;
      const { zoomIn, zoomOut, setTransform, state, instance } =
        transformRef.current;

      const activeState = state || instance?.transformState;

      if (!activeState) {
        console.warn("No active state found for keyboard navigation", {
          state,
          instance: !!instance,
        });
        return;
      }

      const moveStep = MOVE_STEP_BASE / activeState.scale;

      switch (e.key) {
        case "+":
        case "=":
          e.preventDefault();
          zoomIn(0.2);
          break;
        case "-":
        case "_":
          e.preventDefault();
          zoomOut(0.2);
          break;
        case "ArrowLeft":
          e.preventDefault();
          setTransform(
            activeState.positionX + moveStep * activeState.scale,
            activeState.positionY,
            activeState.scale,
          );
          break;
        case "ArrowRight":
          e.preventDefault();
          setTransform(
            activeState.positionX - moveStep * activeState.scale,
            activeState.positionY,
            activeState.scale,
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setTransform(
            activeState.positionX,
            activeState.positionY + moveStep * activeState.scale,
            activeState.scale,
          );
          break;
        case "ArrowDown":
          e.preventDefault();
          setTransform(
            activeState.positionX,
            activeState.positionY - moveStep * activeState.scale,
            activeState.scale,
          );
          break;
      }
    },
    [transformRef],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const panToSeat = useCallback((seat: Seat) => {
    if (!transformRef.current) return;
    const { setTransform, state, instance } = transformRef.current;
    const activeState = state || instance?.transformState;
    if (!activeState) return;

    const wrapper = instance?.wrapperComponent;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();

    // Center the seat in the viewport
    const newX = rect.width / 2 - seat.x * activeState.scale;
    const newY = rect.height / 2 - seat.y * activeState.scale;

    setTransform(newX, newY, activeState.scale, 300, "easeOut");
  }, []);

  const hoveredSeat = useMemo(() => {
    // ... rest of the memo and initial checks ...
    const activeId = hoveredSeatId || pinnedSeat?.id;
    if (!activeId || !venue) return null;
    for (const section of venue.sections) {
      for (const row of section.rows) {
        const seat = row.seats.find((s) => s.id === activeId);
        if (seat) return { seat, section, row };
      }
    }
    return null;
  }, [hoveredSeatId, pinnedSeat, venue]);

  if (loading) return <div className="loading">Loading Venue...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!venue) return null;

  return (
    <div className="seating-map-container">
      <TransformWrapper
        ref={transformRef}
        initialScale={INITIAL_SCALE}
        minScale={MIN_SCALE}
        maxScale={MAX_SCALE}
        centerOnInit
        limitToBounds={false}
        onTransformed={updateVisibleSeats}
      >
        <TransformComponent
          wrapperStyle={{ width: "100%", height: "100%" }}
          contentStyle={{ width: venue.map.width, height: venue.map.height }}
        >
          <SeatCanvas
            venue={venue}
            onSeatClick={(seat) => {
              toggleSeat(seat);
              setHoveredSeatId(seat.id);
            }}
            hoveredSeatId={hoveredSeatId || pinnedSeat?.id || null}
            setHoveredSeatId={setHoveredSeatId}
          />
        </TransformComponent>
      </TransformWrapper>

      {hoveredSeat && (
        <div className="seat-tooltip">
          <div className="tooltip-section">{hoveredSeat.section.label}</div>
          <div className="tooltip-row-seat">
            Row {hoveredSeat.row.index} • Seat {hoveredSeat.seat.col}
          </div>
          <div className="tooltip-price">
            Price Tier {hoveredSeat.seat.priceTier}
          </div>
          <div className={`tooltip-status ${hoveredSeat.seat.status}`}>
            {hoveredSeat.seat.status.toUpperCase()}
          </div>
        </div>
      )}

      <div className="sr-only">
        <h2>Seating Map</h2>
        <p>
          Use arrow keys to pan the map. Use +/- keys to zoom. Tab to navigate
          visible seats.
        </p>
        <div role="application" aria-label="Interactive seating map">
          {visibleSeats.map((seat: Seat) => (
            <button
              key={seat.id}
              aria-label={`Seat ${seat.id}, Price Tier ${seat.priceTier}, ${seat.status}`}
              onClick={() => toggleSeat(seat)}
              onFocus={() => {
                setPinnedSeat(seat);
                panToSeat(seat);
              }}
              onBlur={() => setPinnedSeat(null)}
            >
              Select Seat {seat.id}
            </button>
          ))}
          {visibleSeats.length === 0 && (
            <p>No seats in current view. Pan to see more.</p>
          )}
        </div>
      </div>

      <div className="map-controls">
        <div className="orientation-helper">
          <p>MAIN COURT CENTERED</p>
        </div>
        <div className="legend">
          <div className="legend-item">
            <span className="dot available"></span> Available
          </div>
          <div className="legend-item">
            <span className="dot selected"></span> Selected
          </div>
          <div className="legend-item">
            <span className="dot sold"></span> Sold
          </div>
        </div>
      </div>
    </div>
  );
};
