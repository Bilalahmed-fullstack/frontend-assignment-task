import React from "react";
import { VenueProvider } from "../store/VenueContext";

export const Layout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <VenueProvider>
      <div className="layout-root">
        <header className="app-header">
          <div className="container">
            <h1>Metropolis Arena Seating</h1>
          </div>
        </header>
        <main className="app-main">{children}</main>
      </div>
    </VenueProvider>
  );
};
