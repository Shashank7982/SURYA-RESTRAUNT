import { useState } from "react";
import { Sparkles, Utensils } from "lucide-react";
import {
  galleryColumn1,
  galleryColumn2,
  galleryColumn3,
  type GalleryDish,
} from "@/data/galleryDishes";

function DishCard({ dish }: { dish: GalleryDish }) {
  return (
    <article className="group relative overflow-hidden rounded-sm border border-border/50 bg-[#130d0a] transition-all duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-premium">
      <div className="relative aspect-[4/3] overflow-hidden bg-black">
        <img
          src={dish.image}
          alt={dish.name}
          width={700}
          height={525}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {/* Subtle black tablecloth vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#130d0a] via-transparent to-black/30" />

        {dish.tag && (
          <span className="absolute top-3 right-3 rounded-xs border border-primary/30 bg-black/75 px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.16em] text-primary uppercase backdrop-blur-xs">
            {dish.tag}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5">
        <span className="text-[10px] font-medium tracking-[0.2em] text-primary/80 uppercase">
          {dish.category}
        </span>
        <h4 className="font-display mt-1 text-base text-foreground transition-colors duration-300 group-hover:text-primary sm:text-lg">
          {dish.name}
        </h4>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {dish.desc}
        </p>
      </div>
    </article>
  );
}

function InfiniteScrollColumn({
  dishes,
  animationClass,
}: {
  dishes: GalleryDish[];
  animationClass: string;
}) {
  // Duplicate for seamless infinite loop
  const list = [...dishes, ...dishes];

  return (
    <div className="relative overflow-hidden">
      <div
        className={`flex flex-col gap-5 will-change-transform hover:[animation-play-state:paused] ${animationClass}`}
      >
        {list.map((dish, idx) => (
          <DishCard key={`${dish.id}-${idx}`} dish={dish} />
        ))}
      </div>
    </div>
  );
}

export function InfiniteDishesGallery() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <section className="relative border-t border-border bg-[#0d0907] py-24 sm:py-32">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[650px] rounded-full bg-primary/5 blur-[140px]" />
        <div className="absolute bottom-10 left-10 size-72 rounded-full bg-amber-600/5 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs text-primary">
            <Sparkles className="size-3.5" />
            <span className="font-semibold tracking-[0.22em] uppercase">Our Gallery</span>
          </div>

          <h2 className="font-display mt-5 text-4xl leading-tight sm:text-5xl lg:text-6xl">
            A Symphony of Indian <span className="text-primary">Culinary Artistry</span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Immerse yourself in our continuous showcase of over 30 authentic delicacies — from
            fragrant slow-dum biryanis to charcoal-grilled tandoori kebabs, served with
            sophistication on midnight linen.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs tracking-wider text-muted-foreground/70 uppercase">
            <Utensils className="size-3.5 text-primary/70" />
            <span>Hover over any column to pause and admire</span>
          </div>
        </div>

        {/* 3-Column Infinite Scrolling Viewport */}
        <div
          className="relative mt-14 h-[780px] overflow-hidden sm:h-[860px]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Top & bottom subtle fade masks */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-[#0d0907] via-[#0d0907]/80 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-[#0d0907] via-[#0d0907]/80 to-transparent" />

          {/* 3 Columns */}
          <div
            className={`grid grid-cols-1 gap-5 md:grid-cols-3 sm:gap-6 ${
              isPaused ? "[&_*]:[animation-play-state:paused]" : ""
            }`}
          >
            {/* Column 1 (Scrolls Up) */}
            <InfiniteScrollColumn
              dishes={galleryColumn1}
              animationClass="animate-scroll-up-col1"
            />

            {/* Column 2 (Scrolls Down) */}
            <InfiniteScrollColumn
              dishes={galleryColumn2}
              animationClass="animate-scroll-down-col2"
            />

            {/* Column 3 (Scrolls Up) */}
            <InfiniteScrollColumn
              dishes={galleryColumn3}
              animationClass="animate-scroll-up-col3"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
