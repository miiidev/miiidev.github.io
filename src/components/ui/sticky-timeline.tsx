import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { cn } from "../../lib/utils";
import type { TimelineItem } from "../../types/timeline";

interface StickyTimelineProps {
  sectionTitle?: string;
  sectionSubtitle?: string;
  items: TimelineItem[];
  className?: string;
}

export function StickyTimeline({
  sectionTitle = "Experience",
  sectionSubtitle = "Roles and work that shaped how I build.",
  items,
  className,
}: StickyTimelineProps) {
  const streamRef = useRef<HTMLDivElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const yearRefs = useRef<(HTMLDivElement | null)[]>([]);
  const updateRef = useRef<() => void>(() => {});
  const [activeIndex, setActiveIndex] = useState(0);

  // Track scroll progress along the item stream itself (not the whole
  // section, whose header would offset the fill). With "start center" →
  // "end center", the beam runs 0→100% across exactly the dot stream.
  const { scrollYProgress } = useScroll({
    target: streamRef,
    offset: ["start center", "end center"],
  });

  // Single source of truth: dots light up exactly when the beam tip passes
  // them. Both are measured live from rendered geometry each frame, so line
  // and dots can never desync — whatever the content heights, track offsets,
  // or scroll speed. (A separate viewport-center rule used before drifted
  // apart from the beam at the end of the stream.)
  useEffect(() => {
    const update = () => {
      const track = trackWrapRef.current;
      if (!track) return;
      const trackRect = track.getBoundingClientRect();
      const tipY = trackRect.top + scrollYProgress.get() * trackRect.height;
      let active = -1;
      dotRefs.current.forEach((dot, i) => {
        if (!dot) return;
        const rect = dot.getBoundingClientRect();
        if (tipY >= rect.top + rect.height / 2) active = i;
      });
      setActiveIndex((prev) =>
        active < 0 || prev === active ? prev : active
      );
    };
    updateRef.current = update;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length, scrollYProgress]);

  // Keep each left year block level with its card: mirror the matching
  // right item's height so labels sit exactly beside their dots, whatever
  // the content heights (and whatever gets added later). ResizeObserver
  // re-syncs on font loads, image loads, and viewport changes.
  useEffect(() => {
    const sync = () => {
      itemRefs.current.forEach((el, i) => {
        const year = yearRefs.current[i];
        if (el && year) year.style.minHeight = `${el.offsetHeight}px`;
      });
    };
    sync();
    const ro = new ResizeObserver(() => {
      sync();
      updateRef.current();
    });
    itemRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [items.length]);

  // Calculate top-to-bottom height for the active progress line
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const activeItem = items[activeIndex] ?? items[0];

  if (!activeItem) return null;

  return (
    <section
      className={cn("relative w-full bg-transparent py-12 font-sans", className)}
    >
      {/* Header Section */}
      <div className="mb-16">
        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-copy mb-4">
          {sectionTitle}
        </h2>
        <p className="text-muted text-base md:text-lg max-w-xl">
          {sectionSubtitle}
        </p>
      </div>

      {/* Mobile sticky active year (left column is hidden below lg).
          Sticks to the top while scrolling, including at the end of the timeline. */}
      <div className="lg:hidden sticky top-4 z-30 mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.year + activeItem.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="inline-flex max-w-full items-baseline gap-2 rounded-full border border-edge bg-surface/90 px-4 py-2 backdrop-blur"
          >
            <span className="shrink-0 font-mono text-sm font-bold text-accent">
              {activeItem.year}
            </span>
            <span className="truncate text-xs text-muted">
              {activeItem.tagline || activeItem.title}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative">

        {/* LEFT COLUMN: one year per row, each sticky beside its own dot
            while its card is in view (desktop). Hidden on mobile, where the
            sticky pill + per-card year tag carry the context instead. */}
        <div className="lg:col-span-5 hidden lg:block">
          <div className="space-y-24">
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              const isLit = index <= activeIndex;
              return (
                <div
                  key={item.id || index}
                  ref={(el) => {
                    yearRefs.current[index] = el;
                  }}
                >
                  <div className="lg:sticky lg:top-1/2 lg:-translate-y-1/2">
                    <div
                      className={cn(
                        "transition-all duration-500 ease-out",
                        isLit
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-4"
                      )}
                    >
                    <h3
                      className={cn(
                        "text-4xl md:text-5xl font-black tracking-tighter leading-none select-none transition-colors duration-200",
                        isActive ? "text-copy" : "text-dim"
                      )}
                    >
                      {item.year}
                    </h3>
                    <p className="text-muted italic text-sm mt-2 font-serif">
                      {item.tagline || item.title}
                    </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Scroll Stream */}
        <div className="lg:col-span-7 relative pl-6 md:pl-10">

          {/* Static Background Vertical Line — starts at first-dot center
              (dot top-1.5 + half of h-4 = 14px) so nothing leaks above it */}
          <div aria-hidden="true" className="absolute left-0 top-[14px] bottom-0 w-[2px] bg-edge" />

          {/* Animated Active Line (wrapper bounds the fill to the track,
              so 100% ends flush instead of overshooting by the top offset) */}
          <div ref={trackWrapRef} aria-hidden="true" className="absolute left-0 top-[14px] bottom-0 w-[2px]">
            <motion.div
              style={{ height: lineHeight }}
              className="absolute left-0 top-0 w-[2px] bg-accent origin-top"
            />
          </div>

          {/* Timeline Items Stream */}
          <div ref={streamRef} className="space-y-24">
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              const isLit = index <= activeIndex;

              return (
                <div
                  key={item.id || index}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  className="relative group"
                >
                  {/* Node Dot on the Line */}
                  <div
                    aria-hidden="true"
                    ref={(el) => {
                      dotRefs.current[index] = el;
                    }}
                    className={cn(
                      "absolute -left-[31px] md:-left-[47px] top-1.5 w-4 h-4 rounded-full border-2 transition-all duration-300 z-10",
                      isLit
                        ? "bg-accent border-accent scale-125 shadow-[0_0_12px_rgba(55,247,18,0.8)]"
                        : "bg-surface border-edge"
                    )}
                  />

                  {/* Year Tag above Title (mobile only — desktop shows the
                      big row year beside the dot) */}
                  <span
                    className={cn(
                      "lg:hidden text-xs font-mono font-semibold uppercase tracking-wider transition-colors block mb-1",
                      isActive ? "text-accent" : "text-dim"
                    )}
                  >
                    {item.year}
                  </span>

                  {/* Item Main Title */}
                  <h4
                    className={cn(
                      "text-2xl md:text-3xl font-bold transition-colors duration-200",
                      isActive ? "text-copy" : "text-dim"
                    )}
                  >
                    {item.title}
                  </h4>

                  {/* Organization / Subtitle */}
                  {item.organization && (
                    <span className="text-xs font-mono text-dim block mt-1">
                      {item.organization}
                    </span>
                  )}

                  {/* Description Paragraph */}
                  <p className="text-muted text-sm md:text-base leading-relaxed mt-3 max-w-xl">
                    {item.description}
                  </p>

                  {/* Custom Content Slot */}
                  {item.content && (
                    <div className="mt-4">{item.content}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
