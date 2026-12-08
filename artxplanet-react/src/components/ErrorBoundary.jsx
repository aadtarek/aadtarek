import { Component } from 'react';

// Catches a crash in one page so the rest of the site keeps working instead of turning white.
export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('Page error:', error, info?.componentStack); }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="section page-top crash">
        <p className="eyebrow">Something went wrong · <span dir="rtl">حصلت مشكلة</span></p>
        <h1 className="display xl">Let’s try that again</h1>
        <p className="muted">This page hit a problem while loading. Your cart is safe.</p>
        <div className="crash-actions">
          <button className="pill dark big" onClick={() => window.location.reload()}>Reload page</button>
          <a className="pill outline big" href="/">Go home</a>
        </div>
      </main>
    );
  }
}
