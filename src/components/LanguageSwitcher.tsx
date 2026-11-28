import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { cn } from "@/lib/utils";

const options: { code: Lang; label: string; native: string }[] = [
  { code: "de", label: "DE", native: "Deutsch" },
  { code: "en", label: "EN", native: "English" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const current = options.find((o) => o.code === lang)!;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t("a11y.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-sm border border-border px-2.5 py-2 text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:border-primary hover:text-primary"
      >
        <Languages className="size-4" />
        {current.label}
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-40 border border-border bg-background py-1 shadow-premium"
        >
          {options.map((o) => (
            <li key={o.code}>
              <button
                type="button"
                role="option"
                aria-selected={o.code === lang}
                onClick={() => {
                  setLang(o.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors hover:text-primary",
                  o.code === lang ? "text-primary" : "text-muted-foreground",
                )}
              >
                {o.native}
                {o.code === lang && <Check className="size-3.5" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
