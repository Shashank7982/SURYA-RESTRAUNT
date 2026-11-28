import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { restaurant } from "@/data/restaurant";
import { useLang } from "@/i18n/LanguageProvider";
import { useLocalizedContent } from "@/i18n/content";
import { BrandLogo } from "@/components/BrandLogo";

export function SiteFooter() {
  const { t } = useLang();
  const { hours } = useLocalizedContent();

  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-3">
        <div>
          <BrandLogo variant="footer" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {t("tagline")}. {t("footer.text")}
          </p>
          <p className="eyebrow mt-6">{t("offer")}</p>
        </div>

        <div>
          <h3 className="text-sm tracking-[0.25em] text-foreground uppercase">
            {t("footer.contact")}
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                {restaurant.address.street}
                <br />
                {restaurant.address.city}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="size-4 shrink-0 text-primary" />
              <a href={restaurant.phoneHref} className="hover:text-primary">
                {restaurant.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="size-4 shrink-0 text-primary" />
              <a href={`mailto:${restaurant.email}`} className="hover:text-primary">
                {restaurant.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm tracking-[0.25em] text-foreground uppercase">
            {t("footer.hours")}
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {hours.map((h) => (
              <li key={h.days}>
                <span className="block text-foreground">{h.days}</span>
                {h.times.map((time) => (
                  <span key={time} className="block">
                    {time}
                  </span>
                ))}
              </li>
            ))}
          </ul>
          <nav className="mt-6 flex flex-wrap gap-4 text-xs tracking-wide text-muted-foreground">
            <Link to="/speisekarte" className="hover:text-primary">
              {t("nav.menu")}
            </Link>
            <Link to="/reservierung" className="hover:text-primary">
              {t("nav.reserve")}
            </Link>
            <Link to="/kontakt" className="hover:text-primary">
              {t("nav.directions")}
            </Link>
          </nav>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {restaurant.fullName}, Salzburg
      </div>
    </footer>
  );
}
