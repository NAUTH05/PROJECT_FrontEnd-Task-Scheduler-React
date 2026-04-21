import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Notion-style page transition wrapper.
 * Triggers a fade-in-up animation on every route change.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const [displayKey, setDisplayKey] = useState(location.key);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (location.key !== displayKey) {
      setIsAnimating(true);
      // Brief delay to allow CSS re-trigger
      requestAnimationFrame(() => {
        setDisplayKey(location.key);
        setIsAnimating(false);
      });
    }
  }, [location.key, displayKey]);

  return (
    <div
      key={displayKey}
      className="page-enter"
      style={{
        willChange: 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}
