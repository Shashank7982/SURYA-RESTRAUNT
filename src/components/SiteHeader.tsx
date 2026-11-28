import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogOut, Menu, Phone, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { restaurant } from "@/data/restaurant";
import { cn } from "@/lib/utils";
import { useLang } from "@/i18n/LanguageProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BrandLogo } from "@/components/BrandLogo";
import type { TranslationKey } from "@/i18n/translations";
import { currentStaff, logout } from "@/lib/backend/functions";

const nav = [
  { to: "/", key: "nav.home" },
  { to: "/ueber-uns", key: "nav.about" },
  { to: "/speisekarte", key: "nav.menu" },
  { to: "/reservierung", key: "nav.reserve" },
  { to: "/kontakt", key: "nav.contact" },
] as const satisfies readonly { to: string; key: TranslationKey }[];

type StaffUser = { id: string; name: string; email: string; role: "owner" | "manager" | "kitchen" | "editor" };

const staffDashboard = (role: StaffUser["role"]) =>
  role === "owner" ? "/inhaber" : role === "kitchen" ? "/kueche" : "/betrieb";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [staff, setStaff] = useState<StaffUser | null>(null);
  const { t, lang } = useLang();
  const router = useRouter();
  const getCurrentStaff = useServerFn(currentStaff);
  const signOut = useServerFn(logout);

  const refreshStaff = async () => {
    try {
      setStaff(await getCurrentStaff());
    } catch {
      setStaff(null);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    void refreshStaff();
    window.addEventListener("surya:staff-session-changed", refreshStaff);
    return () => window.removeEventListener("surya:staff-session-changed", refreshStaff);
  }, [getCurrentStaff]);

  const logoutStaff = async () => {
    await signOut();
    setStaff(null);
    setOpen(false);
    window.dispatchEvent(new Event("surya:staff-session-changed"));
    await router.navigate({ to: "/" });
  };

  const staffLabel = staff?.role === "owner" ? (lang === "en" ? "Owner" : "Inhaber") : staff?.role === "manager" ? (lang === "en" ? "Manager" : "Leitung") : staff?.role === "kitchen" ? (lang === "en" ? "Kitchen" : "Küche") : (lang === "en" ? "Editor" : "Redaktion");
  const logoutLabel = lang === "en" ? "Log out" : "Abmelden";

  return (
    <>
      <div className="gradient-ember overflow-hidden text-primary-foreground">
        <div className="animate-promo-marquee flex w-max will-change-transform motion-reduce:animate-none">
          {Array.from({ length: 6 }, (_, index) => index > 0).map((isDuplicate, index) => (
            <div
              key={index}
              aria-hidden={isDuplicate}
              className="flex shrink-0 items-center gap-2 px-4 py-[5px] text-[10px] font-bold tracking-[0.14em] whitespace-nowrap uppercase"
            >
              <span>{t("offer")}</span>
              <span className="opacity-50">•</span>
              <span>{t("header.callNow")}</span>
              <a
                href={restaurant.phoneHref}
                tabIndex={isDuplicate ? -1 : undefined}
                className="font-bold hover:underline"
              >
                {restaurant.phone}
              </a>
              <span className="opacity-50">•</span>
            </div>
          ))}
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 transition-colors duration-500",
          scrolled ? "bg-background/85 border-b border-border backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1 sm:px-6">
          <Link to="/" className="group block" aria-label={restaurant.fullName}>
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-4 md:flex lg:gap-6">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-xs tracking-wide text-muted-foreground transition-colors hover:text-primary lg:text-sm"
                activeProps={{ className: "text-primary" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {t(item.key)}
              </Link>
            ))}
            <LanguageSwitcher />
            {staff ? <><Link to={staffDashboard(staff.role)} className="text-xs tracking-wide text-primary transition-colors hover:text-primary/75 lg:text-sm">{staffLabel}</Link><button type="button" onClick={() => void logoutStaff()} className="inline-flex items-center gap-1 text-xs tracking-wide text-muted-foreground transition-colors hover:text-primary lg:text-sm"><LogOut className="size-3.5" />{logoutLabel}</button></> : <Link to="/login" className="text-xs tracking-wide text-muted-foreground transition-colors hover:text-primary lg:text-sm">{lang === "en" ? "Login" : "Anmelden"}</Link>}
            <Link
              to="/bestellen"
              className="gradient-ember rounded-sm px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-primary-foreground uppercase transition-transform hover:scale-[1.03] lg:px-5 lg:text-xs lg:tracking-[0.18em]"
            >
              {t("cta.order")}
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <LanguageSwitcher />
            <button
              onClick={() => setOpen(true)}
              aria-label={t("a11y.openMenu")}
              className="rounded-sm border border-border p-2 text-foreground"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="bg-background fixed inset-0 z-100 flex flex-col md:hidden">
          <div className="flex items-center justify-between px-4 py-5">
            <BrandLogo />
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <button
                onClick={() => setOpen(false)}
                aria-label={t("a11y.closeMenu")}
                className="rounded-sm border border-border p-2"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>
          <nav className="flex flex-1 flex-col justify-center gap-2 px-6">
            {nav.map((item) =>
              item.to === "/ueber-uns" ? (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={() => setOpen(false)}
                  className="font-display hairline py-4 text-3xl text-foreground"
                >
                  {t(item.key)}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="font-display hairline py-4 text-3xl text-foreground"
                >
                  {t(item.key)}
                </Link>
              ),
            )}
            <Link
              to="/bestellen"
              className="gradient-ember mt-8 rounded-sm px-6 py-4 text-center text-sm font-semibold tracking-[0.2em] text-primary-foreground uppercase"
            >
              {t("cta.order")}
            </Link>
            {staff ? <div className="mt-3 grid gap-3 text-center text-sm"><Link to={staffDashboard(staff.role)} onClick={() => setOpen(false)} className="text-primary underline underline-offset-4">{staffLabel}</Link><button type="button" onClick={() => void logoutStaff()} className="inline-flex items-center justify-center gap-2 text-muted-foreground underline underline-offset-4"><LogOut className="size-4" />{logoutLabel}</button></div> : <Link to="/login" onClick={() => setOpen(false)} className="mt-3 text-center text-sm text-muted-foreground underline underline-offset-4">{lang === "en" ? "Login" : "Anmelden"}</Link>}
            <a
              href={restaurant.phoneHref}
              className="mt-3 flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground"
            >
              <Phone className="size-4" /> {restaurant.phone}
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
