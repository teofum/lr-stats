"use client";

import { useEffect, useState } from "react";

const numberFormatter = new Intl.NumberFormat();

interface AnimatedNumberProps {
  value: number;
  delay?: number;
  duration?: number;
}

function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

export default function AnimatedNumber({
  value,
  delay = 0,
  duration = 1500,
}: AnimatedNumberProps) {
  const [displayedValue, setDisplayedValue] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let animationFrame = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (prefersReducedMotion || duration <= 0) {
        setDisplayedValue(value);
        return;
      }

      if (startTime === null) {
        startTime = timestamp + delay;
        setDisplayedValue(0);
      }

      if (timestamp < startTime) {
        animationFrame = requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      setDisplayedValue(Math.round(value * easeOutCubic(progress)));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(tick);
      }
    };

    animationFrame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(animationFrame);
  }, [value, delay, duration]);

  return <>{numberFormatter.format(displayedValue)}</>;
}
