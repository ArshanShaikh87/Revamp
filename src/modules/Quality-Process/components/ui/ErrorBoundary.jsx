import React from 'react';
import styles from './ErrorBoundary.module.css';

/**
 * Keeps a crash inside its own area. Wrap a page or a tab with it.
 * resetKey: when it changes (e.g. location.key) the boundary tries to render the children again.
 */
export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(`[${this.props.name ?? 'Quality Process'}] crashed:`, error, info.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className={styles.box} role="alert">
        <h2 className={styles.title}>{this.props.name ? `${this.props.name} could not be loaded` : 'Something went wrong'}</h2>
        <p className={styles.text}>This part of the page hit an error. The rest of the application is not affected.</p>
        {import.meta.env.DEV && <pre className={styles.details}>{String(error?.message ?? error)}</pre>}
        <button type="button" className={styles.button} onClick={this.reset}>Try again</button>
      </div>
    );
  }
}