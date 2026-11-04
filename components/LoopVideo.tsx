"use client";

import { useEffect, useRef } from "react";

// A muted looping clip that only plays while it is on screen (Q43, shared with the
// Christmas offers). With reduced motion it stays on its poster and shows controls, so
// nothing moves unless the visitor presses play.
export default function LoopVideo({
  src,
  poster,
  label,
  className,
}: {
  src: string;
  poster: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.controls = true;
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.muted = true;
          video.play().catch((error: DOMException) => {
            // A fast scroll pauses before play() settles (AbortError): not a failure.
            // Only a browser that refuses autoplay gets the controls.
            if (error.name === "NotAllowedError") video.controls = true;
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      className={className}
    />
  );
}
