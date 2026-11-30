"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { GalleryItem } from "@/lib/types";
import { cx } from "@/utils/cx";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

export function HeroSlideshow({ gallery }: { gallery: GalleryItem[] }) {
  const slides = (gallery.filter((item) => item.featured).length
    ? gallery.filter((item) => item.featured)
    : gallery
  ).slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userPlaybackChoice, setUserPlaybackChoice] = useState<boolean | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    () => false,
  );
  const isPlaying = userPlaybackChoice ?? !prefersReducedMotion;

  useEffect(() => {
    if (slides.length < 2 || !isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length]);

  const activeSlide = slides[activeIndex];

  return (
    <div className={cx(
      "hero-visual absolute inset-0 overflow-hidden bg-background-secondary-default",
      isPlaying && "hero-motion-enabled",
    )}>
      {slides.map((slide, index) => (
        <Image
          key={slide.id}
          src={slide.src}
          alt={index === activeIndex ? slide.title : ""}
          fill
          priority={index === 0}
          unoptimized
          sizes="100vw"
          className={cx("hero-slide object-cover", index === activeIndex && "hero-slide-active")}
        />
      ))}
      <div className="hero-scrim absolute inset-0" />

      <div className="absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1600px] items-end justify-between gap-8 px-6 pb-8 text-text-white sm:px-10 sm:pb-12 lg:px-16 lg:pb-14">
        <div className="min-w-0">
          <p className="mb-3 text-caption-1-medium text-text-white/80">
            {activeSlide?.category} · {activeSlide?.location}
          </p>
          <p className="font-editorial text-title-2-regular sm:text-title-1-regular">
            {activeSlide?.title}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {slides.length > 1 && (
            <button
              type="button"
              aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
              aria-pressed={isPlaying}
              onClick={() => setUserPlaybackChoice(!isPlaying)}
              className="rounded-full border border-text-white/40 px-3 py-1 text-caption-1-medium text-text-white transition-colors hover:bg-text-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
          )}
          {slides.length > 1 && (
            <div className="flex items-center gap-2" role="group" aria-label="Choose a featured photograph">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show ${slide.title}`}
                  aria-pressed={activeIndex === index}
                  onClick={() => setActiveIndex(index)}
                  className={cx("hero-dot", activeIndex === index && "hero-dot-active")}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="hero-frame-mark pointer-events-none absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 lg:block">
        <span className="font-editorial text-display-2-regular text-text-white/70">A</span>
      </div>
    </div>
  );
}
