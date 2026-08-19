"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type Slide = {
  title: string;
  body: string;
};

export const ContentSlider = ({
  slides,
  intervalMs = 7000,
}: {
  slides: Slide[];
  intervalMs?: number;
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) {
      return;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs, paused, slides.length]);

  const slide = slides[index];
  if (!slide) {
    return null;
  }

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-card/90 p-6 ring-1 ring-foreground/8 backdrop-blur-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div key={slide.title} className="page-enter min-w-0 space-y-2">
        <h3 className="font-heading text-xl font-semibold tracking-tight text-balance">
          {slide.title}
        </h3>
        <p className="max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground">
          {slide.body}
        </p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {slides.map((item, slideIndex) => (
          <button
            key={item.title}
            type="button"
            aria-label={item.title}
            aria-current={slideIndex === index}
            className={cn(
              "h-2 rounded-full transition-all",
              slideIndex === index
                ? "w-8 bg-primary"
                : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50",
            )}
            onClick={() => setIndex(slideIndex)}
          />
        ))}
      </div>
    </div>
  );
};
