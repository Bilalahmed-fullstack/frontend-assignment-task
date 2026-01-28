# Metropolis Arena Seating Map

A high-performance, accessible React + TypeScript application for rendering large-scale event seating maps.

## Design Goals & Architecture

### 1. Performance at Scale (15,000+ Seats)

To achieve a smooth 60fps experience on mid-range hardware:

- **Spatial Hashing**: Seats are indexed into a grid-based spatial hash ($O(1)$ lookup). This makes mouse interactions (hover, click) instant regardless of seat count.
- **Viewport Culling**: The rendering engine calculates the visible area and only draws seats within that bounding box.
- **HTML5 Canvas**: Chosen over SVG to minimize DOM node overhead while maintaining pixel-perfect control.

### 2. Inclusive Accessibility & UX

- **Dynamic SR Layer**: A visually hidden but focusable accessibility layer automatically updates to show only seats in the current viewport. This prevents DOM bloat while ensuring screen reader users can navigate thousands of seats efficiently.
- **Keyboard Navigation**:
  - `Arrow Keys`: Pan the map.
  - `+/-`: Zoom in and out.
  - `Tab`: Jump between visible seats.
- **Live Summary**: Instant subtotal calculation and selection limits (max 8 seats) with persistence via `localStorage`.

### 3. Reliability

- **Unit Testing**: Core logic (selection, pricing, limits) is backed by a Vitest suite.
- **TypeScript**: Strict typing ensures data integrity between the API and components.

## Getting Started

1. **Install Dependencies**:
   ```bash
   pnpm install
   ```
2. **Start Development**:
   ```bash
   pnpm dev
   ```
3. **Run Tests**:
   ```bash
   pnpm test
   ```

## Tech Stack & Libraries

- **React 19 / TypeScript**: Core framework and type safety.
- **Vite**: Ultra-fast build tool and development server.
- **Vitest**: Native Vite testing framework for fast unit tests.
- **react-zoom-pan-pinch**: Handles high-performance zooming and panning for the canvas seating map, providing a native-like experience for large-scale data visualization.
- **Prettier / ESLint**: Configured with a unified pipeline (`eslint-plugin-prettier`) to enforce consistent code style and catch potential bugs during development.
