import React from 'react';
import { clearStorage } from '../utils/storage';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    window.location.reload();
  };

  handleClearStorage = () => {
    clearStorage();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <div className="error-icon">⚠️</div>
            <h1>Something went wrong</h1>
            <p>The application encountered an unexpected error.</p>
            {this.state.error && (
              <div className="error-message">
                <code>{this.state.error.toString()}</code>
              </div>
            )}
            {this.state.errorInfo && (
              <details className="error-details">
                <summary>Error Details</summary>
                <pre>{this.state.errorInfo.componentStack}</pre>
              </details>
            )}
            <div className="error-actions">
              <button className="error-btn error-btn-primary" onClick={this.handleReset}>
                Reset Application
              </button>
              <button className="error-btn error-btn-secondary" onClick={this.handleClearStorage}>
                Clear Storage & Reset
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
