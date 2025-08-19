import React, { useState, useRef, useEffect } from 'react';
import LandingPage1 from './LandingPage1/LandingPage1';
import LandingPage2 from './LandingPage2/LandingPage2';
import './LandingPageTransition.css';

const REVERSE_TRIGGER_DELAY = 100; // ms to stay at top before triggering reverse
const ANIMATION_DURATION = 400; // ms, should match CSS

const LandingPageContainer = () => {
  const [showPage2, setShowPage2] = useState(false);
  const [animateOut, setAnimateOut] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [reverseAnimating, setReverseAnimating] = useState(false);
  const page1Ref = useRef(null);
  const page2Ref = useRef(null);
  const reverseTimeout = useRef(null);

  // Forward transition: LandingPage1 -> LandingPage2
  useEffect(() => {
    if (!showPage2 && !animateOut) {
      const handleScroll = () => {
        const el = page1Ref.current;
        if (el) {
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 5) {
            setAnimateOut(true);
          }
        }
      };
      const el = page1Ref.current;
      if (el) {
        el.addEventListener("scroll", handleScroll);
      }
      return () => {
        if (el) {
          el.removeEventListener("scroll", handleScroll);
        }
      };
    }
  }, [showPage2, animateOut]);

  // Reverse transition: LandingPage2 -> LandingPage1 (with delay)
  useEffect(() => {
    if (showPage2 && !reverse && !reverseAnimating) {
      const handleScroll = () => {
        const el = page2Ref.current;
        if (el) {
          if (el.scrollTop <= 5) {
            if (!reverseTimeout.current) {
              reverseTimeout.current = setTimeout(() => {
                setReverseAnimating(true);
                reverseTimeout.current = null;
              }, REVERSE_TRIGGER_DELAY);
            }
          } else {
            if (reverseTimeout.current) {
              clearTimeout(reverseTimeout.current);
              reverseTimeout.current = null;
            }
          }
        }
      };
      const el = page2Ref.current;
      if (el) {
        el.addEventListener("scroll", handleScroll);
      }
      return () => {
        if (el) {
          el.removeEventListener("scroll", handleScroll);
        }
        if (reverseTimeout.current) {
          clearTimeout(reverseTimeout.current);
          reverseTimeout.current = null;
        }
      };
    }
  }, [showPage2, reverse, reverseAnimating]);

  // When animation ends, show page 2 or 1
  useEffect(() => {
    if (animateOut) {
      const timer = setTimeout(() => {
        setShowPage2(true);
        setAnimateOut(false);
      }, ANIMATION_DURATION); // match animation duration
      return () => clearTimeout(timer);
    }
    if (reverseAnimating) {
      const timer = setTimeout(() => {
        setShowPage2(false);
        setReverseAnimating(false);
      }, ANIMATION_DURATION);
      return () => clearTimeout(timer);
    }
  }, [animateOut, reverseAnimating]);

  // Reset scroll position to top when showing LandingPage2
  useEffect(() => {
    if (showPage2 && page2Ref.current) {
      page2Ref.current.scrollTop = 0;
    }
  }, [showPage2]);

  useEffect(() => {
    const handleGoHome = () => {
      setShowPage2(false);
      setAnimateOut(false);
      setReverse(false);
      setReverseAnimating(false);
      if (page1Ref.current) page1Ref.current.scrollTop = 0;
    };
    window.addEventListener('goHome', handleGoHome);
    return () => window.removeEventListener('goHome', handleGoHome);
  }, []);

  if (!showPage2) {
    return (
      <div style={{ height: "100vh", overflow: "hidden" }}>
        <div
          ref={page1Ref}
          className={animateOut ? "slide-up-out" : ""}
          style={{ height: "100vh", overflowY: "auto", transition: 'none' }}
        >
          <LandingPage1 />
        </div>
      </div>
    );
  } else {
    return (
      <div style={{ height: "100vh", overflow: "hidden" }}>
        <div
          ref={page2Ref}
          className={reverseAnimating ? "slide-down-out" : ""}
          style={{ height: "100vh", overflowY: "auto", transition: 'none' }}
        >
          <LandingPage2 />
        </div>
      </div>
    );
  }
};

export default LandingPageContainer; 