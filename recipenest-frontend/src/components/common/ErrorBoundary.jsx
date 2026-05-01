import { Component } from 'react';

// Error boundary to prevent full app crash from render errors.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div style={{ padding: 40 }}>Something went wrong. Please refresh the app.</div>;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
