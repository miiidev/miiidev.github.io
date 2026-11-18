import { Component, type ReactNode } from 'react';

interface AbsentProps {
  children: ReactNode;
  /** Shown instead if the children fail; nothing by default. */
  fallback?: ReactNode;
}

/** Renders the fallback (or nothing) if its children throw: a failed 3D chunk or WebGL context. */
export default class Absent extends Component<AbsentProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
