"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { freeCollection as collection } from "@/lib/collections";
import { TrackedLink } from "@/components/tracked-actions";

export default function WallpaperCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const wallpapers = collection.wallpapers;

  function updateActiveSlide() {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;

    const index = Math.round(track.scrollLeft / track.clientWidth);

    setActiveIndex(
      Math.max(0, Math.min(index, wallpapers.length - 1))
    );
  }

  function goToSlide(index: number) {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    track.scrollTo({
      left: index * track.clientWidth,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section
      aria-label="Moonlit Meadows wallpaper previews"
      aria-roledescription="carousel"
      className="wallpaper-carousel"
      style={{
        width: "100%",
        maxWidth: "360px",
        marginInline: "auto",
      }}
    >
      <div className="carousel-toolbar">
        <p className="carousel-label">Preview the collection</p>

        <div className="carousel-controls">
          <span className="carousel-counter">
            {String(activeIndex + 1).padStart(2, "0")}
            <span aria-hidden="true"> / </span>
            <span className="sr-only">of </span>
            {String(wallpapers.length).padStart(2, "0")}
          </span>

          <button
            type="button"
            aria-label="Previous wallpaper"
            aria-controls="wallpaper-slides"
            disabled={activeIndex === 0}
            onClick={() => goToSlide(activeIndex - 1)}
            className="carousel-arrow"
          >
            <span aria-hidden="true">←</span>
          </button>

          <button
            type="button"
            aria-label="Next wallpaper"
            aria-controls="wallpaper-slides"
            disabled={activeIndex === wallpapers.length - 1}
            onClick={() => goToSlide(activeIndex + 1)}
            className="carousel-arrow"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div
        id="wallpaper-slides"
        ref={trackRef}
        onScroll={updateActiveSlide}
        tabIndex={0}
        aria-label="Swipe or use the arrow buttons to explore six wallpapers"
        style={{
          position: "relative",
          display: "flex",
          gap: 0,
          width: "100%",
          overflowX: "auto",
          overscrollBehaviorX: "contain",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
        }}
      >
        {wallpapers.map((wallpaper, index) => (
          <figure
            key={wallpaper.id}
            className="carousel-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${wallpapers.length}: ${wallpaper.title}`}
            style={{
              flex: "0 0 100%",
              width: "100%",
              minWidth: 0,
              scrollSnapAlign: "start",
              scrollSnapStop: "always",
            }}
          >
            <div className="carousel-image">
              <Image
                src={`/artwork/moonlit-meadows/${wallpaper.id}.webp`}
                width={940}
                height={1672}
                alt={wallpaper.alt}
                sizes="(max-width: 395px) calc(100vw - 36px), 360px"
                preload={index === 0}
              />
            </div>

            <figcaption className="carousel-caption">
              <h3>{wallpaper.title}</h3>

              <TrackedLink
                href={`/downloads/moonlit-meadows/${wallpaper.id}.jpg`}
                download={`${wallpaper.id}.jpg`}
                event="wallpaper_download"
                item={wallpaper.id}
                aria-label={`Download ${wallpaper.title} as a JPG`}
                className="carousel-download"
              >
                Save JPG <span aria-hidden="true">↓</span>
              </TrackedLink>
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="carousel-hint">
        Swipe to explore · Six original wallpapers
      </p>
    </section>
  );
}