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
          <div className="keyboard-guide-inline">
            <div className="guide-items-horizontal">
              <div className="guide-item">
                <span className="guide-label">Pan</span>
                <div className="guide-keys">
                  <span className="key-tag">Arrows</span>
                </div>
              </div>
              <div className="guide-item">
                <span className="guide-label">Zoom</span>
                <div className="guide-keys">
                  <span className="key-tag">+/-</span>
                </div>
              </div>
              <div className="guide-item">
                <span className="guide-label">Select</span>
                <div className="guide-keys">
                  <span className="key-tag">Tab</span>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="app-main">{children}</main>
      </div>
    </VenueProvider>
  );
};
