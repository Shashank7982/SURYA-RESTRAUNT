import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, Phone, Users } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import tandoor from "@/assets/tandoor.jpg";
import { restaurant } from "@/data/restaurant";
import { submitReservation } from "@/lib/backend/functions";
import { useLang } from "@/i18n/LanguageProvider";
import { useLocalizedContent } from "@/i18n/content";

const title = "Tisch reservieren — Surya Indisches Restaurant Salzburg";
const description =
  "Reservieren Sie Ihren Tisch im Surya in Salzburg, Klessheimer Allee 78. Mittwoch bis Montag, 11:30–14:00 und 17:30–22:00 Uhr.";

export const Route = createFileRoute("/reservierung")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Reservierung,
});

const field =
  "w-full border border-input bg-surface/60 px-4 py-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary";
const timeSlots = Array.from({ length: 48 }, (_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, "0");
  return `${hour}:${index % 2 === 0 ? "00" : "30"}`;
});

function Reservierung() {
  const { t, lang } = useLang();
  const { hours } = useLocalizedContent();
  const copy =
    lang === "en"
      ? {
          intro: "Send a reservation request in a few steps. We’ll confirm it by phone or email.",
          name: "Your name",
          email: "Email address",
          phone: "Phone number",
          date: "Reservation date",
          time: "Reservation time",
          guests: "Number of guests",
          seating: "Seating preference",
          noPreference: "No preference",
          indoor: "Indoor",
          outdoor: "Outdoor",
          corner: "Corner table",
          other: "Other preference",
          seatingNote: "Tell us about another seating preference",
          note: "Occasion, suggestions, allergies, or any preparation/customisation you need",
          sending: "Sending…",
          success: "Reservation request received",
          successText: "We’ll confirm your request by phone or email.",
          error: "Could not send reservation request",
          fallback: "Please try again or call us.",
        }
      : {
          intro:
            "Senden Sie Ihre Reservierungsanfrage in wenigen Schritten. Wir bestätigen diese telefonisch oder per E-Mail.",
          name: "Ihr Name",
          email: "E-Mail-Adresse",
          phone: "Telefonnummer",
          date: "Reservierungsdatum",
          time: "Reservierungszeit",
          guests: "Anzahl der Gäste",
          seating: "Sitzplatzwunsch",
          noPreference: "Keine Präferenz",
          indoor: "Innenbereich",
          outdoor: "Außenbereich",
          corner: "Ecktisch",
          other: "Anderer Wunsch",
          seatingNote: "Weiteren Sitzplatzwunsch beschreiben",
          note: "Anlass, Hinweise, Allergien oder gewünschte Vorbereitungen/Sonderwünsche",
          sending: "Wird gesendet…",
          success: "Reservierungsanfrage erhalten",
          successText: "Wir bestätigen Ihre Anfrage telefonisch oder per E-Mail.",
          error: "Reservierungsanfrage konnte nicht gesendet werden",
          fallback: "Bitte versuchen Sie es erneut oder rufen Sie uns an.",
        };
  const createReservation = useServerFn(submitReservation);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "2",
    seatingPreference: "no_preference" as
      "no_preference" | "indoor" | "outdoor" | "corner" | "other",
    seatingNote: "",
    note: "",
  });
  const set = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <div className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <p className="eyebrow">{t("res.eyebrow")}</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl">{t("res.h1")}</h1>
        <p className="mt-5 max-w-lg text-muted-foreground">{copy.intro}</p>

        <form
          className="mt-10 grid gap-4 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setIsSubmitting(true);
            try {
              await createReservation({
                data: {
                  ...form,
                  guests: Number(form.guests),
                  phone: form.phone,
                  seatingNote: form.seatingNote || undefined,
                  note: form.note || undefined,
                },
              });
              toast.success(copy.success, { description: copy.successText });
              setForm({
                name: "",
                email: "",
                phone: "",
                date: "",
                time: "",
                guests: "2",
                seatingPreference: "no_preference",
                seatingNote: "",
                note: "",
              });
            } catch (error) {
              toast.error(copy.error, {
                description: error instanceof Error ? error.message : copy.fallback,
              });
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <label className="sr-only" htmlFor="reservation-name">
            {copy.name}
          </label>
          <input
            id="reservation-name"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            placeholder={copy.name}
            value={form.name}
            onChange={set("name")}
            className={field}
          />
          <label className="sr-only" htmlFor="reservation-email">
            {copy.email}
          </label>
          <input
            id="reservation-email"
            required
            type="email"
            pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
            autoComplete="email"
            placeholder={copy.email}
            value={form.email}
            onChange={set("email")}
            className={field}
          />
          <label className="sr-only" htmlFor="reservation-phone">
            {copy.phone}
          </label>
          <input
            id="reservation-phone"
            required
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            title="Enter exactly 10 digits."
            autoComplete="tel"
            placeholder={copy.phone}
            value={form.phone}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                phone: event.target.value.replace(/\D/g, "").slice(0, 10),
              }))
            }
            className={field}
          />
          <label className="sr-only" htmlFor="reservation-guests">
            {copy.guests}
          </label>
          <select
            id="reservation-guests"
            required
            value={form.guests}
            onChange={set("guests")}
            className={field}
          >
            {Array.from({ length: 20 }, (_, index) => index + 1).map((guests) => (
              <option key={guests} value={String(guests)}>
                {guests} {guests === 1 ? t("res.person") : t("res.persons")}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="reservation-date">
            {copy.date}
          </label>
          <input
            id="reservation-date"
            required
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={form.date}
            onChange={set("date")}
            className={field}
          />
          <label className="sr-only" htmlFor="reservation-time">
            {copy.time}
          </label>
          <select
            id="reservation-time"
            required
            value={form.time}
            onChange={set("time")}
            className={field}
          >
            <option value="">{copy.time}</option>
            {timeSlots.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="reservation-seating">
            {copy.seating}
          </label>
          <select
            id="reservation-seating"
            value={form.seatingPreference}
            onChange={set("seatingPreference")}
            className={field}
          >
            <option value="no_preference">{copy.noPreference}</option>
            <option value="indoor">{copy.indoor}</option>
            <option value="outdoor">{copy.outdoor}</option>
            <option value="corner">{copy.corner}</option>
            <option value="other">{copy.other}</option>
          </select>
          {form.seatingPreference === "other" && (
            <input
              maxLength={250}
              placeholder={copy.seatingNote}
              value={form.seatingNote}
              onChange={set("seatingNote")}
              className={field}
            />
          )}
          <label className="sr-only" htmlFor="reservation-note">
            {copy.note}
          </label>
          <textarea
            id="reservation-note"
            placeholder={copy.note}
            value={form.note}
            onChange={set("note")}
            rows={4}
            maxLength={1000}
            className={`${field} sm:col-span-2`}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="gradient-ember sm:col-span-2 px-8 py-4 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase transition-transform hover:scale-[1.01] disabled:opacity-60"
          >
            {isSubmitting ? copy.sending : t("res.submit")}
          </button>
        </form>

        <a
          href={restaurant.phoneHref}
          className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
        >
          <Phone className="size-4" /> {t("res.callInstead")} {restaurant.phone}
        </a>
      </div>

      <aside>
        <img
          src={tandoor}
          alt="Tandoori-Grill im Surya"
          width={1200}
          height={1504}
          loading="lazy"
          className="h-72 w-full object-cover"
        />
        <div className="mt-8 space-y-6 border border-border p-8">
          <div className="flex gap-4">
            <Clock className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 className="text-sm tracking-[0.2em] uppercase">{t("res.hours")}</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {hours.map((hour) => (
                  <li key={hour.days}>
                    <span className="block text-foreground">{hour.days}</span>
                    {hour.times.join(" · ")}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex gap-4">
            <Users className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 className="text-sm tracking-[0.2em] uppercase">{t("res.groups")}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{t("res.groupsText")}</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
