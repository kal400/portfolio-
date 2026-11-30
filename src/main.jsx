import React from 'react';
import { createRoot } from 'react-dom/client';
import Portfolio from './Portfolio';

class ErrorBoundary extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() {
    if (this.state.error) return <main className="portfolio-shell" style={{ paddingTop: 80 }}><h1>Something didn't load.</h1><p style={{ margin: '20px 0' }}>Please refresh the page, or get in touch directly.</p><a className="text-link" href="mailto:kaleabawoe@gmail.com">Email Kalab ↗</a></main>;
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode><ErrorBoundary><Portfolio /></ErrorBoundary></React.StrictMode>
);
