import React from "react";
import { Layout } from "./layouts/Layout";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
const SeatingMap = React.lazy(() =>
  import("./components/map/SeatingMap").then((m) => ({
    default: m.SeatingMap,
  })),
);
const SelectionSummary = React.lazy(() =>
  import("./components/map/SelectionSummary").then((m) => ({
    default: m.SelectionSummary,
  })),
);

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Layout>
        <React.Suspense
          fallback={<div className="loading">Initializing...</div>}
        >
          <SelectionSummary />
          <SeatingMap />
        </React.Suspense>
      </Layout>
    </ErrorBoundary>
  );
};

export default App;
