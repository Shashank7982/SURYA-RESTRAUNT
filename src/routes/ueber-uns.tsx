import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Quote } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import interior from "@/assets/interior.jpg";
import aboutHeroFeast from "@/assets/about-hero-feast.jpg";
import tandoor from "@/assets/tandoor.jpg";
import spices from "@/assets/spices.jpg";
import rajKumar from "@/assets/raj-kumar-upadhyay.jpg";
import dishGrid1 from "@/assets/dish-grid1.jpg";
import dishGrid2 from "@/assets/dish-grid2.jpg";
import galleryGrid1 from "@/assets/gallery-grid-1.webp";
import galleryGrid2 from "@/assets/gallery-grid-2.webp";
import { Reveal } from "@/components/Reveal";
import { useLang } from "@/i18n/LanguageProvider";

const title = "Über uns — Surya Indisches Restaurant Salzburg";
const description =
  "Die Geschichte des Surya: Raj Kumar Upadhyay führt seit 2015 in Salzburg ein authentisches indisches Restaurant mit herzlicher Gastfreundschaft.";

export const Route = createFileRoute("/ueber-uns")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: About,
});

const tilePositions = [
  "0% 0%",
  "50% 0%",
  "100% 0%",
  "0% 50%",
  "50% 50%",
  "100% 50%",
  "0% 100%",
  "50% 100%",
  "100% 100%",
];

function tilesFromGrid(src: string, labels: string[]) {
  return labels.map((alt, index) => ({
    src,
    alt,
    position: tilePositions[index] ?? "50% 50%",
  }));
}

const galleryRows = [
  tilesFromGrid(dishGrid1, [
    "Paneer curry",
    "Saffron biryani",
    "Creamy paneer masala",
    "Tandoori prawns",
    "Dal makhani",
    "Tandoori skewers",
    "Palak paneer",
    "Garlic naan",
    "Mango lassi",
  ]),
  tilesFromGrid(galleryGrid1, [
    "Chicken tikka masala",
    "Paneer butter masala",
    "Dal makhani",
    "Vegetable biryani",
    "Lamb rogan josh",
    "Palak paneer",
    "Malai kofta",
    "Garlic naan",
    "Mango kulfi",
  ]),
  tilesFromGrid(galleryGrid2, [
    "Tandoori chicken",
    "Seekh kebabs",
    "Chicken biryani",
    "Chana masala",
    "Aloo gobi",
    "Fish curry",
    "Samosa chaat",
    "Gulab jamun",
    "Masala chai",
  ]),
];

function InfiniteRow({
  items,
  animClass,
}: {
  items: { src: string; alt: string; position: string }[];
  animClass: string;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden">
      <div className={`flex w-max gap-3 ${animClass}`}>
        {doubled.map((dish, i) => (
          <div
            key={i}
            role="img"
            aria-label={dish.alt}
            className="h-[114px] w-[162px] shrink-0 rounded-sm border border-white/10 bg-cover bg-no-repeat shadow-lg transition-transform duration-500 hover:scale-105 sm:h-[130px] sm:w-[194px]"
            style={{
              backgroundImage: `url(${dish.src})`,
              backgroundPosition: dish.position,
              backgroundSize: "300% 300%",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function DeferredGallery() {
  const ref = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsReady(true);
          observer.disconnect();
        }
      },
      // Preload before the visitor reaches the gallery without competing with
      // the first viewport's images, scripts, and fonts.
      { rootMargin: "1200px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-h-[23rem]">
      {isReady ? (
        <div className="space-y-3">
          <InfiniteRow items={galleryRows[0]!} animClass="animate-gallery-left" />
          <InfiniteRow items={galleryRows[1]!} animClass="animate-gallery-right" />
          <InfiniteRow items={galleryRows[2]!} animClass="animate-gallery-left-slow" />
        </div>
      ) : (
        <div className="space-y-3 pt-1" aria-label="Gallery loading">
          <div className="h-[114px] bg-white/[0.035] sm:h-[130px]" />
          <div className="h-[114px] bg-white/[0.025] sm:h-[130px]" />
          <div className="h-[114px] bg-white/[0.035] sm:h-[130px]" />
        </div>
      )}
    </div>
  );
}

function About() {
  const { t, lang } = useLang();
  const heroSupportingText =
    lang === "en"
      ? "A generous table of authentic Indian flavours, prepared with care and served with the warmth of Surya."
      : "Ein reich gedeckter Tisch voller authentischer indischer Aromen – mit Sorgfalt zubereitet und mit der Wärme von Surya serviert.";
  const aboutValues = [
    ["about.value.1.title", "about.value.1.text"],
    ["about.value.2.title", "about.value.2.text"],
    ["about.value.3.title", "about.value.3.text"],
    ["about.value.4.title", "about.value.4.text"],
  ] as const;

  return (
    <div>
      {/* ── Hero ── */}
      <header className="relative overflow-hidden">
        <img
          src={aboutHeroFeast}
          alt="Indisches Festmahl mit Currys, Tandoori, Biryani und Naan im Surya"
          width={1344}
          height={1344}
          fetchPriority="high"
          decoding="async"
          className="h-[58vh] min-h-[30rem] w-full object-cover"
        />
        <div className="veil absolute inset-0" />
        <div className="absolute right-0 bottom-10 left-0 mx-auto max-w-7xl px-4 sm:px-6">
          <p className="eyebrow">{t("about.eyebrow")}</p>
          <h1 className="font-display mt-4 max-w-4xl text-6xl leading-[0.95] sm:text-7xl lg:text-8xl">
            {t("about.h1")}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
            {heroSupportingText}
          </p>
        </div>
      </header>

      {/* ── Every meal has a story ── */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow">{t("about.meal.eyebrow")}</p>
            <h2 className="font-display mt-4 max-w-xl text-4xl leading-tight sm:text-5xl">
              {t("about.meal.title")}
            </h2>
            <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
              {t("about.meal.text")}
            </p>
            <Link
              to="/speisekarte"
              className="gradient-ember mt-8 inline-flex items-center gap-2 rounded-sm px-6 py-3 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase transition-transform hover:scale-[1.03]"
            >
              {t("about.meal.cta")} <ArrowRight className="size-4" />
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <img
              src={dishGrid2}
              alt="Indian fine dining dishes at Surya"
              width={800}
              height={800}
              loading="lazy"
              className="shadow-premium aspect-square w-full rounded-sm object-cover"
            />
          </Reveal>
        </div>
      </section>

      {/* ── Owner Story ── */}
      <section className="border-t border-border bg-surface/30 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="eyebrow mb-4">{t("about.story.eyebrow")}</p>
            <h2 className="font-display mb-16 text-4xl sm:text-5xl">{t("about.story.title")}</h2>
          </Reveal>

          {/* Owner portrait */}
          <div className="mb-20 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <div
                className="relative overflow-hidden rounded-sm bg-[#120c09] shadow-premium"
                style={{ height: "540px" }}
              >
                <div
                  className="pointer-events-none absolute -inset-4 rounded-sm opacity-20"
                  style={{ background: "var(--gradient-ember)", filter: "blur(40px)" }}
                />

                <img
                  src={rajKumar}
                  alt="Raj Kumar Upadhyay – Inhaber von Surya"
                  width={1086}
                  height={1448}
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover object-[center_15%]"
                />

                {/* Gradient for caption legibility */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                  style={{
                    background:
                      "linear-gradient(to top, oklch(0.12 0.012 60 / 95%) 0%, oklch(0.12 0.012 60 / 40%) 60%, transparent 100%)",
                  }}
                />

                <div className="absolute right-6 bottom-4 left-6 z-10">
                  <div>
                    <p className="font-display text-lg font-medium text-foreground">Raj Kumar Upadhyay</p>
                    <p className="eyebrow mt-0.5 text-xs text-primary">
                      {t("owner.role")}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="space-y-6 leading-relaxed">
                <p className="font-display text-2xl leading-relaxed text-foreground sm:text-3xl">
                  {t("story.p1")}
                </p>
                <p className="text-base text-muted-foreground">{t("story.p2")}</p>
                <p className="text-base text-muted-foreground">{t("story.p3")}</p>

                <blockquote
                  className="mt-8 border-l-2 pl-6"
                  style={{ borderColor: "var(--primary)" }}
                >
                  <Quote className="mb-2 size-5 opacity-40" style={{ color: "var(--gold)" }} />
                  <p className="font-display text-xl leading-snug">{t("owner.quote")}</p>
                  <footer className="mt-3 text-xs tracking-[0.2em] uppercase text-muted-foreground">
                    Raj Kumar Upadhyay, {t("owner.role")}
                  </footer>
                </blockquote>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Why choose us ── */}
      <section className="border-b border-border py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="eyebrow text-center">{t("about.why.eyebrow")}</p>
            <h2 className="font-display mt-4 text-center text-4xl sm:text-5xl">
              {t("about.why.title")}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-muted-foreground">
              {t("about.why.text")}
            </p>
            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {aboutValues.map(([titleKey, textKey], index) => (
                <article key={titleKey} className="border border-border bg-background p-7">
                  <span className="font-display text-4xl text-primary">0{index + 1}</span>
                  <h3 className="font-display mt-8 text-2xl">{t(titleKey)}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t(textKey)}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Culinary photos ── */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-24 sm:px-6 md:grid-cols-2">
        <Reveal>
          <img
            src={tandoor}
            alt="Tandoori-Spieße über glühender Holzkohle"
            width={1200}
            height={1504}
            loading="lazy"
            className="h-[30rem] w-full object-cover"
          />
        </Reveal>
        <Reveal delay={120}>
          <img
            src={spices}
            alt="Indische Gewürze in Messingschalen"
            width={1408}
            height={912}
            loading="lazy"
            className="h-[30rem] w-full object-cover"
          />
        </Reveal>
      </section>

      {/* ── Our Gallery ── */}
      <section className="py-20" style={{ background: "oklch(0.13 0.01 60)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="eyebrow mb-3 text-center">{t("gallery.eyebrow")}</p>
            <h2 className="font-display mb-4 text-center text-4xl sm:text-5xl">
              {t("gallery.title")}
            </h2>
            <p className="mx-auto mb-14 max-w-xl text-center text-sm leading-relaxed text-muted-foreground">
              {t("gallery.text")}
            </p>
          </Reveal>

          {/* Gallery animation and its images mount only as it comes into view. */}
          <DeferredGallery />
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="border-t border-border py-20 text-center">
        <Link
          to="/reservierung"
          className="inline-flex items-center gap-2 text-sm tracking-[0.2em] text-primary uppercase hover:gap-3 transition-all duration-300"
        >
          {t("cta.reserve")} <ArrowRight className="size-4" />
        </Link>
      </section>
    </div>
  );
}
