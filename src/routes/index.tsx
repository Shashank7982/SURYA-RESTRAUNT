import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChefHat, Flame, Leaf, Quote, Sparkles, Star, Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import heroCurry from "@/assets/hero-curry.jpg";
import homeHeroWelcome from "@/assets/home-hero-welcome.optimized.webp";
import homeHeroFlavours from "@/assets/home-hero-flavours.optimized.webp";
import homeHeroDining from "@/assets/home-hero-dining.optimized.webp";
import homeHeroBiryani from "@/assets/home-hero-biryani.optimized.webp";
import rajKumarUpadhyay from "@/assets/raj-kumar-upadhyay.jpg";
import tandoor from "@/assets/tandoor.jpg";
import spices from "@/assets/spices.jpg";
import shahiPaneer from "@/assets/shahi-paneer-home.jpg";
import facility01 from "@/assets/restaurant-facility-01.optimized.webp";
import facility02 from "@/assets/restaurant-facility-02.optimized.webp";
import facility03 from "@/assets/restaurant-facility-03.optimized.webp";
import facility04 from "@/assets/restaurant-facility-04.optimized.webp";
import facility05 from "@/assets/restaurant-facility-05.optimized.webp";
import facility06 from "@/assets/restaurant-facility-06.optimized.webp";
import facility07 from "@/assets/restaurant-facility-07.optimized.webp";
import facility08 from "@/assets/restaurant-facility-08.optimized.webp";
import facility09 from "@/assets/restaurant-facility-09.optimized.webp";
import facility10 from "@/assets/restaurant-facility-10.optimized.webp";
import facility11 from "@/assets/restaurant-facility-11.optimized.webp";
import facility12 from "@/assets/restaurant-facility-12.optimized.webp";
import facility13 from "@/assets/restaurant-facility-13.optimized.webp";
import { Reveal } from "@/components/Reveal";
import { restaurant } from "@/data/restaurant";
import { menu } from "@/data/menu";
import { useLang } from "@/i18n/LanguageProvider";
import { useLocalizedContent } from "@/i18n/content";

const title = "Surya Indisches Restaurant Salzburg — Authentische indische Küche";
const description =
  "Authentische indische Küche in Salzburg: Tandoori, Currys und vegetarische Spezialitäten von Chefköchin Sonia Sahani. Klessheimer Allee 78. 10 % Rabatt bei Abholung.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Index,
});

function Index() {
  const { t, lang } = useLang();
  const { reviews } = useLocalizedContent();
  const [heroSlide, setHeroSlide] = useState(0);
  const dishCount = menu.reduce((n, c) => n + c.items.length, 0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % 4);
    }, 6_000);
    return () => window.clearInterval(timer);
  }, []);

  const heroSlides =
    lang === "en"
      ? [
          {
            image: homeHeroWelcome,
            eyebrow: "SURYA INDISCHES RESTAURANT · SALZBURG",
            title: "Welcome to a fine-dining experience",
            accent: "with Surya",
            text: "Discover warm hospitality, thoughtful service and the rich flavours of India in Salzburg.",
            alt: "Butter chicken served in a golden bowl with naan on black linen",
          },
          {
            image: homeHeroFlavours,
            eyebrow: "A TASTE OF INDIA",
            title: "Flavours of India,",
            accent: "elegantly served",
            text: "Traditional recipes, aromatic spices and generous care in every plate.",
            alt: "Indian curry presented in a golden serving bowl",
          },
          {
            image: homeHeroDining,
            eyebrow: "MADE FOR SHARING",
            title: "An evening to",
            accent: "savour together",
            text: "Settle in, share something delicious and make your time at Surya memorable.",
            alt: "A beautifully plated restaurant meal on dark linen",
          },
          {
            image: homeHeroBiryani,
            eyebrow: "A SURYA SIGNATURE",
            title: "Gather around",
            accent: "a royal feast",
            text: "Fragrant biryani, freshly prepared and made for the moments worth celebrating.",
            alt: "Royal golden chicken biryani in a brass bowl",
          },
        ]
      : [
          {
            image: homeHeroWelcome,
            eyebrow: "SURYA INDISCHES RESTAURANT · SALZBURG",
            title: "Willkommen zum Fine-Dining-Erlebnis",
            accent: "bei Surya",
            text: "Entdecken Sie herzliche Gastfreundschaft, aufmerksamen Service und die Vielfalt Indiens in Salzburg.",
            alt: "Butter Chicken in einer goldenen Schale mit Naan auf schwarzem Leinen",
          },
          {
            image: homeHeroFlavours,
            eyebrow: "EIN GESCHMACK INDIENS",
            title: "Aromen Indiens,",
            accent: "elegant serviert",
            text: "Traditionelle Rezepte, duftende Gewürze und viel Sorgfalt auf jedem Teller.",
            alt: "Indisches Curry in einer goldenen Servierschale",
          },
          {
            image: homeHeroDining,
            eyebrow: "GEMEINSAM GENIESSEN",
            title: "Ein Abend zum",
            accent: "Verweilen und Teilen",
            text: "Nehmen Sie Platz, teilen Sie feine Gerichte und machen Sie Ihren Besuch unvergesslich.",
            alt: "Stilvoll angerichtetes Restaurantgericht auf dunklem Leinen",
          },
          {
            image: homeHeroBiryani,
            eyebrow: "EINE SURYA-SPEZIALITÄT",
            title: "Gemeinsam um",
            accent: "ein Festmahl",
            text: "Duftendes Biryani, frisch zubereitet für besondere Augenblicke und gemeinsame Feiern.",
            alt: "Königliches Chicken Biryani in einer goldenen Schale",
          },
        ];

  const signatures = [
    {
      name: "Chicken Tikka Masala",
      cat: t("sig.1.cat"),
      desc: t("sig.1.desc"),
      img: heroCurry,
    },
    {
      name: "Tandoori Chicken",
      cat: t("sig.2.cat"),
      desc: t("sig.2.desc"),
      img: tandoor,
    },
    {
      name: "Paneer Butter Masala",
      cat: t("sig.3.cat"),
      desc: t("sig.3.desc"),
      img: shahiPaneer,
    },
  ];

  const values = [
    {
      icon: Sparkles,
      t: t("about.value.1.title"),
      d: t("about.value.1.text"),
    },
    { icon: Leaf, t: t("about.value.2.title"), d: t("about.value.2.text") },
    { icon: ChefHat, t: t("about.value.3.title"), d: t("about.value.3.text") },
    { icon: Star, t: t("about.value.4.title"), d: t("about.value.4.text") },
  ];
  const facilities = [
    facility01,
    facility02,
    facility03,
    facility04,
    facility05,
    facility06,
    facility07,
    facility08,
    facility09,
    facility10,
    facility11,
    facility12,
    facility13,
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative flex min-h-[82vh] items-end overflow-hidden">
        {heroSlides.map((slide, index) => {
          const isActive = index === heroSlide;
          const isNext = index === (heroSlide + 1) % heroSlides.length;
          if (!isActive && !isNext) return null;
          return (
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.alt}
              width={1374}
              height={1145}
              fetchPriority={isActive && heroSlide === 0 ? "high" : "low"}
              loading={isActive || isNext ? "eager" : "lazy"}
              decoding="async"
              aria-hidden={!isActive}
              className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1800ms] ease-in-out ${isActive ? "scale-100 opacity-100" : "scale-[1.025] opacity-0"}`}
            />
          );
        })}
        <div className="veil absolute inset-0" />
        <div
          key={heroSlide}
          className="relative mx-auto w-full max-w-7xl animate-[hero-copy-in_700ms_ease-out_both] px-4 pb-20 sm:px-6 sm:pb-28"
        >
          <p className="eyebrow">{heroSlides[heroSlide]!.eyebrow}</p>
          <h1 className="font-display mt-5 max-w-4xl text-5xl leading-[1.05] sm:text-7xl lg:text-8xl">
            {heroSlides[heroSlide]!.title}
            <span className="block text-primary">{heroSlides[heroSlide]!.accent}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {heroSlides[heroSlide]!.text}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/speisekarte"
              className="gradient-ember group inline-flex items-center gap-2 rounded-sm px-7 py-4 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:scale-[1.03]"
            >
              {t("cta.discoverMenu")}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/bestellen"
              className="inline-flex items-center gap-2 rounded-sm border border-border px-7 py-4 text-xs font-semibold tracking-[0.2em] text-foreground uppercase transition-colors hover:border-primary hover:text-primary"
            >
              {t("cta.order")}
            </Link>
          </div>
          <div
            className="mt-8 flex items-center gap-2"
            aria-label={lang === "en" ? "Hero slides" : "Startseiten-Slides"}
          >
            {heroSlides.map((slide, index) => (
              <button
                key={slide.eyebrow}
                type="button"
                aria-label={`${lang === "en" ? "Show slide" : "Slide anzeigen"} ${index + 1}`}
                aria-current={index === heroSlide ? "true" : undefined}
                onClick={() => setHeroSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-500 ${index === heroSlide ? "w-10 bg-primary" : "w-3 bg-foreground/40 hover:bg-foreground/70"}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="border-y border-border bg-surface/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border px-4 sm:px-6 lg:grid-cols-4">
          {[
            {
              k: restaurant.rating.score,
              v: t("home.stat.reviews", { n: restaurant.rating.count }),
            },
            { k: `${dishCount}`, v: t("home.stat.dishes") },
            { k: "25+", v: t("home.stat.years") },
            { k: "10 %", v: t("home.stat.discount") },
          ].map((s) => (
            <div key={s.v} className="px-4 py-8 text-center">
              <div className="font-display text-3xl text-primary sm:text-4xl">{s.k}</div>
              <div className="mt-2 text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                {s.v}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 1: EVERY MEAL HAS A STORY TO TELL */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="max-w-xl">
              <h2 className="font-display text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">
                {t("home.meal.line1")} <br />
                <span className="text-primary">{t("home.meal.line2")}</span>
              </h2>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t("home.meal.text")}
              </p>
              <div className="mt-8">
                <Link
                  to="/speisekarte"
                  className="gradient-ember inline-flex items-center gap-2 rounded-sm px-8 py-4 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:scale-[1.03]"
                >
                  {t("home.meal.cta")} <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="group relative overflow-hidden rounded-sm border border-border/60 bg-[#120c09] shadow-premium">
              <img
                src={heroCurry}
                alt="Culinary feast on black table"
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 2: WHY CHOOSE US / EXPERIENCE THE DIFFERENCE */}
      <section className="border-t border-border bg-surface/30 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow">{t("about.why.eyebrow")}</p>
              <h2 className="font-display mt-4 text-4xl leading-tight sm:text-5xl">
                {t("about.why.title")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                {t("about.why.text")}
              </p>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
              {[
                {
                  icon: Sparkles,
                  title: t("about.value.1.title"),
                  desc: t("about.value.1.text"),
                },
                {
                  icon: Leaf,
                  title: t("about.value.2.title"),
                  desc: t("about.value.2.text"),
                },
                {
                  icon: ChefHat,
                  title: t("about.value.3.title"),
                  desc: t("about.value.3.text"),
                },
                {
                  icon: Star,
                  title: t("about.value.4.title"),
                  desc: t("about.value.4.text"),
                },
              ].map((card, i) => (
                <Reveal key={card.title} delay={i * 80} as="div">
                  <div className="group relative flex h-full flex-col rounded-sm border border-border/60 bg-[#140e0b] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-premium">
                    <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-amber-600/70 text-primary-foreground shadow-glow">
                      <card.icon className="size-5" />
                    </div>
                    <h3 className="font-display mt-6 text-lg text-foreground transition-colors group-hover:text-primary">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                      {card.desc}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR STORY / BRINGING AUTHENTIC GERMAN FLAVORS SINCE 1999 */}
      <section className="border-t border-border bg-[#0d0907] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <Reveal>
              <div className="relative">
                <div className="shadow-premium relative aspect-[4/3] overflow-hidden rounded-sm bg-[#120c09]">
                  <img
                    src={rajKumarUpadhyay}
                    alt="Owner of Surya Restaurant"
                    width={1086}
                    height={1448}
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover object-[center_15%]"
                  />

                  {/* Subtle gradient overlay at bottom for depth */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />

                </div>

                {/* 25+ Years of Experience Badge matching the UI style */}
                <div className="absolute -top-6 -left-6 z-20 flex size-24 flex-col items-center justify-center rounded-full bg-gradient-to-br from-primary via-amber-600 to-amber-700 text-center font-bold text-primary-foreground shadow-glow sm:size-28">
                  <span className="font-display text-2xl sm:text-3xl leading-none">25+</span>
                  <span className="mt-0.5 text-[9px] sm:text-[10px] uppercase tracking-wider leading-tight">
                    Years of
                    <br />
                    Experience
                  </span>
                </div>

                <div className="absolute -right-4 -bottom-8 hidden bg-background p-6 sm:block border border-border/60">
                  <Quote className="size-5 text-primary" />
                  <p className="font-display mt-3 max-w-[16rem] text-lg leading-snug">
                    Bringing Authentic Flavors
                  </p>
                  <p className="mt-3 text-xs tracking-[0.2em] text-muted-foreground uppercase">
                    Raj Kumar Upadhyay · {t("owner.role")}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <p className="eyebrow">{t("home.story.eyebrow")}</p>
              <h2 className="font-display mt-4 text-4xl leading-tight sm:text-5xl">
                {t("home.owner.title")}
              </h2>
              <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground">
                <p>{t("story.p1")}</p>
                <p>{t("story.p2")}</p>
              </div>
              <Link
                to="/ueber-uns"
                className="mt-8 inline-flex items-center gap-2 text-sm tracking-[0.2em] text-primary uppercase hover:gap-3"
              >
                {t("cta.moreAbout")} <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* RESTAURANT FACILITIES */}
      <section className="overflow-hidden border-t border-border bg-[#100b08] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="eyebrow text-center">{t("facilities.eyebrow")}</p>
            <h2 className="font-display mt-4 text-center text-4xl sm:text-5xl">
              {t("facilities.title")}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("facilities.text")}
            </p>
          </Reveal>
        </div>
        <div className="mt-12 overflow-x-hidden" aria-label={t("facilities.title")}>
          <div className="facility-marquee-track flex w-max animate-[facility-scroll_72s_linear_infinite] hover:[animation-play-state:paused]">
            {[...facilities, ...facilities].map((src, index) => (
              <figure
                key={`${index}-${src}`}
                className="group relative mr-4 h-[230px] w-[280px] shrink-0 overflow-hidden border border-border/60 bg-[#140e0b] sm:h-[280px] sm:w-[380px]"
              >
                <img
                  src={src}
                  alt="Surya restaurant dining space"
                  width={1600}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* SIGNATURES */}
      <section className="border-t border-border bg-surface/30 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{t("home.sig.eyebrow")}</p>
            <h2 className="font-display mt-4 text-4xl sm:text-5xl">{t("home.sig.h2")}</h2>
          </Reveal>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {signatures.map((d, i) => (
              <Reveal key={d.name} delay={i * 120} as="article">
                <div className="group relative overflow-hidden">
                  <img
                    src={d.img}
                    alt={d.name}
                    width={1200}
                    height={1400}
                    loading="lazy"
                    decoding="async"
                    className="h-[26rem] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="veil absolute inset-0" />
                  <div className="absolute right-6 bottom-6 left-6">
                    <span className="eyebrow">{d.cat}</span>
                    <h3 className="font-display mt-2 text-2xl">{d.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14 text-center">
            <Link
              to="/speisekarte"
              className="inline-flex items-center gap-2 border border-border px-8 py-4 text-xs tracking-[0.2em] uppercase transition-colors hover:border-primary hover:text-primary"
            >
              {t("cta.fullMenu")} <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="border-t border-border bg-surface/30 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">{t("home.reviews.eyebrow")}</p>
              <h2 className="font-display mt-4 text-4xl sm:text-5xl">{t("home.reviews.h2")}</h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-display text-5xl text-primary">{restaurant.rating.score}</span>
              <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                {t("home.reviews.from")} {restaurant.rating.count}
                <br />
                {t("rating.source")}
              </div>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.author} delay={i * 100}>
                <figure className="h-full border border-border bg-background p-8">
                  <div className="flex gap-1 text-primary">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-5 text-sm leading-relaxed text-muted-foreground">
                    „{r.text}“
                  </blockquote>
                  <figcaption className="mt-6 text-xs tracking-[0.18em] uppercase">
                    {r.author}
                    <span className="ml-2 text-muted-foreground/60">{r.when}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <img
          src={spices}
          alt="Indische Gewürze"
          width={1408}
          height={912}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover opacity-40"
        />
        <div className="veil absolute inset-0" />
        <div className="relative mx-auto max-w-3xl px-4 py-28 text-center sm:px-6">
          <p className="eyebrow">{t("home.cta.eyebrow")}</p>
          <h2 className="font-display mt-4 text-4xl sm:text-6xl">{t("home.cta.h2")}</h2>
          <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
            {restaurant.address.street}, {restaurant.address.city}. {t("home.cta.text")}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/reservierung"
              className="gradient-ember rounded-sm px-8 py-4 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase"
            >
              {t("cta.reserve")}
            </Link>
            <a
              href={restaurant.phoneHref}
              className="rounded-sm border border-border px-8 py-4 text-xs font-semibold tracking-[0.2em] uppercase hover:border-primary hover:text-primary"
            >
              {restaurant.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
