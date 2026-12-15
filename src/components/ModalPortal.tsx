import React from 'react';
import { createPortal } from 'react-dom';

interface ModalPortalProps {
  children: React.ReactNode;
}

/**
 * Renders modal overlays directly into document.body so that CSS `position: fixed`
 * is always anchored to the currently visible active viewport rather than any
 * scrolled parent container that might have CSS transforms or animations.
 */
export default function ModalPortal({ children }: ModalPortalProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  return createPortal(children, document.body);
}
