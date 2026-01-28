import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container">
          <div className="error-boundary-card">
            <h2>Something went wrong</h2>
            <p>An unexpected error occurred while rendering the seating map.</p>
            {this.state.error && (
              <pre className="error-details">{this.state.error.message}</pre>
            )}
            <button onClick={this.handleReload} className="btn-reload">
              Reload Application
            </button>
          </div>

          <style>{`
            .error-boundary-container {
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              width: 100vw;
              background: #0a0a0b;
              color: white;
              font-family: 'Outfit', sans-serif;
              padding: 20px;
              box-sizing: border-box;
            }
            .error-boundary-card {
              background: #18191b;
              padding: 40px;
              border-radius: 16px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.5);
              text-align: center;
              max-width: 500px;
              border: 1px solid #2a2a2d;
            }
            h2 {
              margin-top: 0;
              color: #ff4d4d;
              font-size: 24px;
            }
            p {
              color: #a0a0a5;
              line-height: 1.6;
            }
            .error-details {
              background: #000;
              padding: 12px;
              border-radius: 8px;
              text-align: left;
              font-size: 13px;
              color: #f0f0f0;
              overflow-x: auto;
              margin: 20px 0;
              border: 1px solid #333;
            }
            .btn-reload {
              background: #10b981;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.2s;
            }
            .btn-reload:hover {
              background: #059669;
              transform: translateY(-2px);
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}
