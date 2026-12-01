"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { GalleryItem } from "@/lib/types";
import { cx } from "@/utils/cx";

export function HeroSlideshow({
  gallery,
  onActiveChange,
}: {
  gallery: GalleryItem[];
  onActiveChange?: (id: string) => void;
}) {
  const slides = (gallery.filter((item) => item.featured).length
    ? gallery.filter((item) => item.featured)
    : gallery
  ).slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeId = slides[activeIndex]?.id;

  useEffect(() => {
    if (activeId && onActiveChange) onActiveChange(activeId);
  }, [activeId, onActiveChange]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="hero-visual hero-motion-enabled absolute inset-0 overflow-hidden bg-background-secondary-default lg:order-2 lg:relative lg:inset-auto lg:h-auto lg:w-[54%]">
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
      <div className="hero-plate-blend absolute inset-y-0 left-0 z-10 hidden w-1/3 lg:block" aria-hidden />
      <div className="hero-scrim absolute inset-0" />

      <div className="absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1600px] items-end justify-end gap-4 px-5 pb-6 text-text-white sm:px-10 sm:pb-8 lg:px-16 lg:pb-10">
        <span className="text-caption-1-medium tabular-nums text-text-white/65">
          {String(activeIndex + 1).padStart(2, "0")}
          <span className="mx-1 text-text-white/35">/</span>
          {String(slides.length).padStart(2, "0")}
        </span>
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
  );
}
