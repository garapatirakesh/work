import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

console.log('Main.tsx is executing...');

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("React Error Boundary Caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red', fontFamily: 'monospace' }}>
          <h1>Something went wrong.</h1>
          <p>React Error Boundary caught an error.</p>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.message}</pre>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.stack}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

// Global error handlers to catch render/runtime errors
window.onerror = function (message, source, lineno, colno, error) {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; padding: 20px; background: #ffebee; color: #b71c1c; z-index: 9999; font-family: monospace; white-space: pre-wrap;';
  errorDiv.innerHTML = `
    <h3>Runtime Error</h3>
    <div>Message: ${message}</div>
    <div>Source: ${source}:${lineno}:${colno}</div>
    <div>Stack: ${error?.stack || 'No stack trace'}</div>
  `;
  document.body.appendChild(errorDiv);
  // Do not return true, let it bubble to console
};

window.onunhandledrejection = function (event) {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position: fixed; bottom: 0; left: 0; width: 100%; padding: 20px; background: #fff3e0; color: #e65100; z-index: 9999; font-family: monospace; white-space: pre-wrap;';
  errorDiv.innerHTML = `
    <h3>Unhandled Promise Rejection</h3>
    <div>Reason: ${event.reason}</div>
  `;
  document.body.appendChild(errorDiv);
};

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element not found');
  }

  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
} catch (error) {
  console.error('Failed to render app:', error);
}
