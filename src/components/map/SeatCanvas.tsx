import React, { useRef, useEffect, useCallback, useMemo } from "react";
import type { Seat, SeatCanvasProps } from "../../types/venue";
import { useVenue } from "../../store/VenueContext";
import { SEAT_RADIUS, GRID_SIZE, COLORS } from "../../constants/map";

export const SeatCanvas: React.FC<SeatCanvasProps> = ({
  venue,
  onSeatClick,
  hoveredSeatId,
  setHoveredSeatId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { selectedSeats } = useVenue();

  // Calculate section bounds for drawing boundaries and labels
  const sectionBounds = useMemo(() => {
    return venue.sections.map((section) => {
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          minX = Math.min(minX, seat.x);
          minY = Math.min(minY, seat.y);
          maxX = Math.max(maxX, seat.x);
          maxY = Math.max(maxY, seat.y);
        });
      });
      return {
        id: section.id,
        label: section.label,
        x: minX - 40,
        y: minY - 40,
        width: maxX - minX + 80,
        height: maxY - minY + 80,
        centerX: (minX + maxX) / 2,
        topY: minY - 40,
      };
    });
  }, [venue]);

  // Spatial hashing for O(1) seat lookup
  const spatialHash = useMemo(() => {
    const hash = new Map<string, Seat[]>();
    venue.sections.forEach((section) => {
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          const gx = Math.floor(seat.x / GRID_SIZE);
          const gy = Math.floor(seat.y / GRID_SIZE);
          const key = `${gx},${gy}`;
          if (!hash.has(key)) hash.set(key, []);
          hash.get(key)!.push(seat);
        });
      });
    });
    return hash;
  }, [venue]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    const selectedIds = new Set(selectedSeats.map((s) => s.id));

    // PERFORMANCE: Viewport Culling
    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = canvas.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();

    const viewLeft =
      ((parentRect.left - rect.left) / rect.width) * venue.map.width - 100;
    const viewTop =
      ((parentRect.top - rect.top) / rect.height) * venue.map.height - 100;
    const viewRight =
      ((parentRect.right - rect.left) / rect.width) * venue.map.width + 100;
    const viewBottom =
      ((parentRect.bottom - rect.top) / rect.height) * venue.map.height + 100;

    // 0. Draw Basketball Court (Orientation)
    const courtX = venue.map.width / 2;
    const courtY = venue.map.height / 2;
    const cw = 400; // court width
    const ch = 240; // court height

    // Wood floor base
    ctx.fillStyle = "rgba(180, 140, 100, 0.08)";
    ctx.fillRect(courtX - cw / 2, courtY - ch / 2, cw, ch);

    // Boundary lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.setLineDash([]);
    ctx.lineWidth = 2;
    ctx.strokeRect(courtX - cw / 2, courtY - ch / 2, cw, ch);

    // Center line
    ctx.beginPath();
    ctx.moveTo(courtX, courtY - ch / 2);
    ctx.lineTo(courtX, courtY + ch / 2);
    ctx.stroke();

    // Center circle
    ctx.beginPath();
    ctx.arc(courtX, courtY, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Key / Paint area
    ctx.fillStyle = "rgba(59, 130, 246, 0.05)";
    ctx.fillRect(courtX - cw / 2, courtY - 50, 80, 100);
    ctx.fillRect(courtX + cw / 2 - 80, courtY - 50, 80, 100);
    ctx.strokeRect(courtX - cw / 2, courtY - 50, 80, 100);
    ctx.strokeRect(courtX + cw / 2 - 80, courtY - 50, 80, 100);

    // Court Label
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.font = "bold 14px Outfit, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MAIN COURT", courtX, courtY - 10);

    // 1. Draw Section Boundaries & Labels
    sectionBounds.forEach((sb) => {
      // Draw Boundary - Ultra faint solid line
      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      ctx.strokeRect(sb.x, sb.y, sb.width, sb.height);

      // Draw Section Label - Increased offset
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.font = "bold 13px Outfit, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(sb.label.toUpperCase(), sb.centerX, sb.topY - 25);
    });

    // 2. Draw Seats and Row Labels
    venue.sections.forEach((section) => {
      section.rows.forEach((row) => {
        // Draw Row Label at the start of the row
        const firstSeat = row.seats[0];
        const secondSeat = row.seats[1];
        if (firstSeat && firstSeat.y > viewTop && firstSeat.y < viewBottom) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
          ctx.font = "bold 8px Outfit, sans-serif";

          let nx = -30;
          let ny = 0;

          if (secondSeat) {
            const dx = firstSeat.x - secondSeat.x;
            const dy = firstSeat.y - secondSeat.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len > 0) {
              nx = (dx / len) * 30;
              ny = (dy / len) * 30;
            }
          }

          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`R${row.index}`, firstSeat.x + nx, firstSeat.y + ny);
        }

        row.seats.forEach((seat) => {
          if (
            seat.x < viewLeft ||
            seat.x > viewRight ||
            seat.y < viewTop ||
            seat.y > viewBottom
          ) {
            return;
          }

          const isSelected = selectedIds.has(seat.id);
          const isHovered = seat.id === hoveredSeatId;

          ctx.beginPath();
          ctx.arc(seat.x, seat.y, SEAT_RADIUS, 0, Math.PI * 2);

          // Premium Drawing Logic
          if (isSelected || isHovered) {
            ctx.shadowBlur = isHovered ? 15 : 10;
            ctx.shadowColor = isHovered ? "#ffffff" : COLORS.selected;

            // Radial Gradient for depth
            const gradient = ctx.createRadialGradient(
              seat.x - 2,
              seat.y - 2,
              0,
              seat.x,
              seat.y,
              SEAT_RADIUS,
            );

            if (isHovered) {
              gradient.addColorStop(0, "#ffffff");
              gradient.addColorStop(1, "#e2e8f0");
            } else {
              gradient.addColorStop(0, "#60a5fa");
              gradient.addColorStop(1, COLORS.selected);
            }

            ctx.fillStyle = gradient;
          } else {
            ctx.shadowBlur = 0;
            const baseColor =
              COLORS[seat.status as keyof typeof COLORS] || COLORS.available;

            // Subtle gradient for non-selected seats too
            if (seat.status === "available") {
              const gradient = ctx.createRadialGradient(
                seat.x - 1,
                seat.y - 1,
                0,
                seat.x,
                seat.y,
                SEAT_RADIUS,
              );
              gradient.addColorStop(0, "#34d399"); // emerald-400
              gradient.addColorStop(1, COLORS.available);
              ctx.fillStyle = gradient;
            } else {
              ctx.fillStyle = baseColor;
            }
          }

          ctx.fill();

          // Delicate border
          if (seat.status === "available" && !isSelected) {
            ctx.strokeStyle = "rgba(255,255,255,0.15)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.closePath();
        });
      });
    });

    ctx.restore();
  }, [venue, selectedSeats, hoveredSeatId, sectionBounds]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        // High DPI Support
        const dpr = window.devicePixelRatio || 1;
        canvas.style.width = `${venue.map.width}px`;
        canvas.style.height = `${venue.map.height}px`;
        canvas.width = venue.map.width * dpr;
        canvas.height = venue.map.height * dpr;

        const ctx = canvas.getContext("2d");
        if (ctx) ctx.scale(dpr, dpr);

        draw();
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [draw, venue.map.width, venue.map.height]);

  useEffect(() => {
    draw();
  }, [draw]);

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * venue.map.width,
      y: ((e.clientY - rect.top) / rect.height) * venue.map.height,
    };
  };

  const findSeatAtPos = (x: number, y: number) => {
    const gx = Math.floor(x / GRID_SIZE);
    const gy = Math.floor(y / GRID_SIZE);

    for (let dx_grid = -1; dx_grid <= 1; dx_grid++) {
      for (let dy_grid = -1; dy_grid <= 1; dy_grid++) {
        const key = `${gx + dx_grid},${gy + dy_grid}`;
        const seatsInCell = spatialHash.get(key);
        if (!seatsInCell) continue;

        for (const seat of seatsInCell) {
          const dx = seat.x - x;
          const dy = seat.y - y;
          if (Math.sqrt(dx * dx + dy * dy) < SEAT_RADIUS) {
            return seat;
          }
        }
      }
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getMousePos(e);
    const seat = findSeatAtPos(x, y);
    const foundId = seat?.id || null;
    if (foundId !== hoveredSeatId) {
      setHoveredSeatId(foundId);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getMousePos(e);
    const seat = findSeatAtPos(x, y);
    if (seat) {
      onSeatClick(seat);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      onMouseLeave={() => setHoveredSeatId(null)}
      className="cursor-pointer"
      style={{ touchAction: "none" }}
    />
  );
};
