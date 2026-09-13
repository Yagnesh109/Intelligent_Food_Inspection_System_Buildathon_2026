import React from "react";
import AppRoutes from "./routes/AppRoutes";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("App ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, textAlign: "center", fontFamily: "sans-serif" }}>
          <h2>Something went wrong loading this page.</h2>
          <p style={{ color: "#dc2626", margin: "16px 0" }}>
            {this.state.error?.toString() || "Unknown rendering error."}
          </p>
          <button 
            onClick={() => window.location.reload()} 
            style={{ padding: "10px 20px", background: "#059669", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
}

export default App;