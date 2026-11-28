import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import interior from "@/assets/interior.jpg";
import { Reveal } from "@/components/Reveal";
import { restaurant } from "@/data/restaurant";
import { useLang } from "@/i18n/LanguageProvider";
import { useLocalizedContent } from "@/i18n/content";

const title = "Kontakt & Anfahrt — Surya Indisches Restaurant Salzburg";
const description =
  "Surya Indisches Restaurant, Klessheimer Allee 78, 5020 Salzburg. Telefon 0662 422921, info@surya-restaurant.at. Öffnungszeiten und Anfahrt.";
const mapQuery = encodeURIComponent(
  `${restaurant.fullName}, ${restaurant.address.street}, ${restaurant.address.city}, ${restaurant.address.country}`,
);
const mapLatitude = 47.810791;
const mapLongitude = 13.0077028;
const mapEmbedUrl =
  `https://www.openstreetmap.org/export/embed.html?bbox=13.0000%2C47.8060%2C13.0170%2C47.8165` +
  `&layer=mapnik&marker=${mapLatitude}%2C${mapLongitude}`;
const appleMapsUrl = `https://maps.apple.com/?q=${mapQuery}`;

export const Route = createFileRoute("/kontakt")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Kontakt,
});

function Kontakt() {
  const { t, lang } = useLang();
  const { hours } = useLocalizedContent();

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <p className="eyebrow">{t("contact.eyebrow")}</p>
          <h1 className="font-display mt-4 text-5xl sm:text-6xl">{t("contact.h1")}</h1>
        </Reveal>

        <div className="mt-12 grid items-center gap-6 lg:grid-cols-2 lg:gap-8">
          <Reveal as="article" className="overflow-hidden border border-border bg-surface/30">
            <div className="relative h-56 overflow-hidden sm:h-64">
              <img
                src={interior}
                alt="Eleganter Gastraum im Surya Indisches Restaurant"
                width={1408}
                height={1008}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
              <div className="veil absolute inset-0" />
            </div>

            <div className="p-6 sm:p-8">
              <p className="eyebrow text-xs">{t("contact.visit")}</p>
              <h2 className="font-display mt-3 text-3xl sm:text-4xl">{t("contact.welcome")}</h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {t("contact.welcomeText")}
              </p>

              <div className="mt-7 space-y-5">
                <ContactDetail icon={MapPin} label={t("contact.address")}>
                  <a
                    href={appleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-primary"
                  >
                    {restaurant.address.street}, {restaurant.address.city}
                  </a>
                </ContactDetail>
                <ContactDetail icon={Phone} label={t("contact.phone")}>
                  <a href={restaurant.phoneHref} className="transition-colors hover:text-primary">
                    {restaurant.phone}
                  </a>
                </ContactDetail>
                <ContactDetail icon={Mail} label={t("contact.email")}>
                  <a
                    href={`mailto:${restaurant.email}`}
                    className="transition-colors hover:text-primary"
                  >
                    {restaurant.email}
                  </a>
                </ContactDetail>
                <ContactDetail icon={Clock} label={t("contact.hours")}>
                  <div className="space-y-2">
                    {hours.map((entry) => (
                      <p key={entry.days}>
                        <span className="text-foreground">{entry.days}</span>
                        <br />
                        {entry.times.join(" · ")}
                      </p>
                    ))}
                  </div>
                </ContactDetail>
              </div>
            </div>
          </Reveal>

          <Reveal
            delay={100}
            as="article"
            className="border border-border bg-surface/30 p-6 sm:p-8"
          >
            <p className="eyebrow text-xs">{t("res.eyebrow")}</p>
            <h2 className="font-display mt-3 text-3xl sm:text-4xl">{t("contact.reserveTitle")}</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {t("contact.reserveText")}
            </p>

            <div className="mt-8 grid grid-cols-3 gap-2" aria-hidden="true">
              {["01", "02", "03"].map((step, index) => (
                <div key={step} className="border-t border-primary/50 pt-3">
                  <span className="font-display text-2xl text-primary">{step}</span>
                  <span className="mt-1 block text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                    {index === 0 ? t("res.date") : index === 1 ? t("res.time") : t("res.guests")}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/reservierung"
              className="gradient-ember mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 py-3 text-center text-xs font-semibold tracking-[0.16em] text-primary-foreground uppercase transition-transform hover:scale-[1.01]"
            >
              {t("contact.reserveCta")} <ArrowRight className="size-4" />
            </Link>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {t("res.callInstead")}{" "}
              <a
                href={restaurant.phoneHref}
                className="underline underline-offset-4 hover:text-primary"
              >
                {restaurant.phone}
              </a>
            </p>

            <CallbackRequestForm lang={lang} />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <p className="eyebrow text-xs">{t("contact.mapTitle")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("contact.mapHint")}</p>
          </div>
          <a
            href={appleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-primary transition-colors hover:text-foreground"
          >
            <MapPin className="size-4" /> {t("contact.mapCta")} <ArrowRight className="size-4" />
          </a>
        </div>

        <a
          href={appleMapsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={t("contact.mapCta")}
          className="group relative block overflow-hidden"
        >
          <iframe
            title={`${t("contact.mapTitle")}: ${restaurant.address.street}, ${restaurant.address.city}`}
            src={mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="pointer-events-none block h-[50vh] min-h-80 w-full border-0 bg-surface grayscale-[0.2] transition-[filter] duration-500 group-hover:grayscale-0"
          />
          <span className="pointer-events-none absolute inset-0 ring-inset ring-primary/0 transition-all group-hover:ring-2 group-hover:ring-primary/40" />
          <span className="pointer-events-none absolute bottom-5 left-5 inline-flex items-center gap-2 border border-border bg-background/90 px-4 py-3 text-xs tracking-[0.12em] text-foreground uppercase backdrop-blur-sm">
            <MapPin className="size-4 text-primary" />
            {restaurant.fullName} · {restaurant.address.city}
          </span>
        </a>
      </section>
    </div>
  );
}

function CallbackRequestForm({ lang }: { lang: "en" | "de" }) {
  const [submitted, setSubmitted] = useState(false);
  const copy =
    lang === "en"
      ? {
          eyebrow: "Need assistance?",
          title: "Request a call",
          intro: "Leave your details and our team will call you back as soon as possible.",
          name: "Your name",
          phone: "Phone number",
          email: "Gmail address",
          purpose: "What is the purpose of your call?",
          button: "Request a call",
          success: "Thank you. Your callback request has been received.",
        }
      : {
          eyebrow: "Brauchen Sie Hilfe?",
          title: "Rückruf anfordern",
          intro: "Hinterlassen Sie Ihre Daten und unser Team ruft Sie so bald wie möglich zurück.",
          name: "Ihr Name",
          phone: "Telefonnummer",
          email: "Gmail-Adresse",
          purpose: "Worum geht es bei Ihrem Anruf?",
          button: "Rückruf anfordern",
          success: "Vielen Dank. Ihre Rückrufanfrage ist bei uns eingegangen.",
        };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <section className="mt-10 border-t border-border pt-8" aria-labelledby="callback-title">
      <p className="eyebrow text-xs">{copy.eyebrow}</p>
      <h3 id="callback-title" className="font-display mt-3 text-2xl sm:text-3xl">
        {copy.title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy.intro}</p>

      {submitted ? (
        <p className="mt-6 border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-primary" role="status">
          {copy.success}
        </p>
      ) : (
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <input
            required
            name="name"
            autoComplete="name"
            placeholder={copy.name}
            className="w-full border border-input bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder={copy.phone}
              className="w-full border border-input bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder={copy.email}
              className="w-full border border-input bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          <textarea
            required
            name="purpose"
            rows={3}
            placeholder={copy.purpose}
            className="w-full resize-y border border-input bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
          />
          <button
            type="submit"
            className="gradient-ember inline-flex min-h-12 w-full items-center justify-center px-5 py-3 text-xs font-semibold tracking-[0.16em] text-primary-foreground uppercase transition-transform hover:scale-[1.01]"
          >
            {copy.button}
          </button>
        </form>
      )}
    </section>
  );
}

function ContactDetail({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0 text-sm leading-relaxed text-muted-foreground">
        <h3 className="mb-1 text-sm font-medium text-foreground">{label}</h3>
        {children}
      </div>
    </div>
  );
}
