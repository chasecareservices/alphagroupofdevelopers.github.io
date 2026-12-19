import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HeroSlide } from "@/types/site";

const SLIDE_MS = 6500;

/**
 * Full-width hero with the slide photos as a cross-fading background.
 * Advances on its own, pauses on hover, keyboard focus, a hidden tab or the
 * pause button, and can be swiped on touch screens. With "reduce motion"
 * turned on it does not advance or zoom by itself.
 */
export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = slides.length;

  const goTo = useCallback((i: number) => setActive(((i % count) + count) % count), [count]);
  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = useCallback(() => goTo(active - 1), [active, goTo]);

  const autoplay = count > 1 && !paused && !hovered && !tabHidden && !reduceMotion;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setTimeout(next, SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [autoplay, next, active]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (count === 0) return null;
  const slide = slides[active];

  return (
    <section
      className="relative isolate overflow-hidden bg-neutral-950 text-white h-[82svh] min-h-[560px] max-h-[860px]"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
      }}
    >
      {/* Background photos, stacked and cross-faded */}
      {slides.map((s, i) => (
        <div
          key={s.id || i}
          aria-hidden="true"
          className={`absolute inset-0 -z-20 transition-opacity duration-[1200ms] ease-in-out ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={s.image || "/hero/at-work.webp"}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "auto"}
            decoding="async"
            // focus keeps the people in frame when a narrow screen crops the photo
            style={{ objectPosition: s.focus || "center" }}
            className={`h-full w-full object-cover ${
              i === active && !reduceMotion ? "hero-kenburns" : ""
            }`}
          />
        </div>
      ))}

      {/* Shade so the text reads over any photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/65 to-black/15 max-md:via-black/75 max-md:to-black/50"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

      {/* Slide text */}
      <div className="container mx-auto flex h-full items-center px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id || active}
            role="group"
            aria-roledescription="slide"
            aria-label={`${active + 1} of ${count}`}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/90 backdrop-blur-sm">
              <Sparkles className="h-3 w-3" /> Alpha Software Architecture
            </div>

            {active === 0 ? (
              <h1 className="mb-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-7xl">
                {slide.title}
              </h1>
            ) : (
              <h2 className="mb-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-7xl">
                {slide.title}
              </h2>
            )}

            <p className="mb-8 max-w-xl font-sans text-base leading-relaxed text-white/85 md:text-xl">
              {slide.desc}
            </p>

            <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
              <Link href={slide.primaryCtaLink || "/projects"}>
                <Button size="lg" className="rounded-none bg-white px-8 py-6 text-base text-neutral-950 hover:bg-white/90">
                  {slide.primaryCtaText || "See our work"} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href={slide.secondaryCtaLink || "/contact"}>
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-none border-white bg-transparent px-8 py-6 text-base text-white hover:bg-white/10 hover:text-white"
                >
                  {slide.secondaryCtaText || "Contact us"}
                </Button>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-6 md:bottom-10">
          <div className="container mx-auto flex items-center justify-between gap-4 px-6">
            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id || i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show slide ${i + 1}: ${s.title}`}
                  aria-current={i === active}
                  className="group flex h-6 items-center"
                >
                  <span
                    className={`block h-[3px] rounded-full transition-all duration-500 ${
                      i === active ? "w-10 bg-white" : "w-5 bg-white/40 group-hover:bg-white/70"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="mr-2 hidden font-mono text-xs text-white/70 sm:inline">
                {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              {!reduceMotion && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10"
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
