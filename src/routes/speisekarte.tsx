import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Leaf, Minus, Plus, Search, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { readCart, writeCart, type CartLine } from "@/lib/cart";
import { useLang } from "@/i18n/LanguageProvider";
import { menu } from "@/data/menu";
import { menuDishImage } from "@/data/menuDishImages";
import { localizeMenu } from "@/i18n/menu";

const title = "Speisekarte — Surya Indisches Restaurant Salzburg";
const description =
  "Die komplette Speisekarte des Surya in Salzburg: Mittagsangebote, Tandoori, Currys, Biryani, Naan, vegetarische Gerichte und Getränke mit aktuellen Preisen.";

export const Route = createFileRoute("/speisekarte")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Speisekarte,
});

const euro = (n: number) => `€ ${n.toFixed(2)}`;

function Speisekarte() {
  const { t, lang } = useLang();
  const menuData = useMemo(() => localizeMenu(menu, lang), [lang]);
  const validIds = new Set(
    menuData.flatMap((category) =>
      category.items.map((item, index) => item.id ?? `${category.id}-${index + 1}`),
    ),
  );
  const [cart, setCart] = useState<CartLine[]>(() =>
    readCart().filter((line) => validIds.has(line.menuItemId)),
  );
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const copy =
    lang === "en"
      ? {
          add: "Add one",
          remove: "Remove one",
          cart: "View order",
          ingredients: "Ingredients & details",
        }
      : {
          add: "Ein Stück hinzufügen",
          remove: "Ein Stück entfernen",
          cart: "Zur Bestellung",
          ingredients: "Zutaten & Details",
        };

  useEffect(() => writeCart(cart), [cart]);
  const [active, setActive] = useState<string>(menuData[0]!.id);
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const adjust = (item: { id: string; name: string; price: number }, change: number) => {
    setCart((current) => {
      const existing = current.find((line) => line.menuItemId === item.id);
      if (!existing && change > 0)
        return [
          ...current,
          { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 },
        ];
      if (!existing) return current;
      const quantity = existing.quantity + change;
      if (quantity <= 0) return current.filter((line) => line.menuItemId !== item.id);
      return current.map((line) => (line.menuItemId === item.id ? { ...line, quantity } : line));
    });
  };

  const searching = query.trim().length > 1;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuData
      .filter((c) => (searching ? true : c.id === active))
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (i) =>
            (!vegOnly || i.veg) &&
            (!searching || i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)),
        ),
      }))
      .filter((c) => c.items.length > 0);
  }, [active, menuData, query, searching, vegOnly]);

  return (
    <div>
      <header className="border-b border-border bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="eyebrow">{t("menu.eyebrow")}</p>
          <h1 className="font-display mt-4 text-5xl sm:text-6xl">{t("menu.h1")}</h1>
          <p className="mt-5 max-w-xl text-muted-foreground">
            {t("menu.intro", { offer: t("offer") })}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("menu.search")}
              className="w-full border border-input bg-surface/60 py-3.5 pr-4 pl-11 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          <button
            onClick={() => setVegOnly((v) => !v)}
            className={cn(
              "inline-flex items-center justify-center gap-2 border px-5 py-3.5 text-xs tracking-[0.2em] uppercase transition-colors",
              vegOnly
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary hover:text-primary",
            )}
          >
            <Leaf className="size-4" /> {t("menu.vegOnly")}
          </button>
        </div>

        {!searching && (
          <nav className="mt-8 -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
            {menuData.map((c) => (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className={cn(
                  "shrink-0 border px-4 py-2.5 text-xs tracking-[0.12em] whitespace-nowrap uppercase transition-colors",
                  active === c.id
                    ? "border-primary text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {c.name}
              </button>
            ))}
          </nav>
        )}

        <div className="mt-12 space-y-16 pb-24">
          {visible.length === 0 && (
            <p className="py-20 text-center text-muted-foreground">{t("menu.empty")}</p>
          )}
          {visible.map((c) => (
            <section key={c.id}>
              <h2 className="font-display hairline pb-4 text-3xl text-primary">{c.name}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {c.items.map((item, index) => {
                  const itemId = item.id || `${c.id}-${index + 1}`;
                  const categoryIndex = menuData.findIndex((category) => category.id === c.id);
                  const itemIndex =
                    menuData[categoryIndex]?.items.findIndex((candidate) => candidate === item) ??
                    index;
                  const globalItemIndex =
                    menuData.slice(0, categoryIndex).reduce((sum, category) => sum + category.items.length, 0) +
                    itemIndex;
                  const quantity = cart.find((line) => line.menuItemId === itemId)?.quantity ?? 0;
                  return (
                    <article
                      key={itemId}
                      className="group overflow-hidden border border-border bg-surface/20 transition-colors hover:border-primary/50"
                    >
                      <div className="relative aspect-[16/8] overflow-hidden border-b border-border bg-black">
                        <img
                          src={menuDishImage(item.name, globalItemIndex)}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          className="size-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/35 to-transparent" />
                      </div>
                      <div className="flex min-h-44 flex-col p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-xl leading-snug text-foreground">
                              {item.name}
                            </h3>
                            {item.veg && (
                              <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-primary uppercase">
                                <Leaf className="size-3" />
                                {lang === "en" ? "Vegetarian" : "Vegetarisch"}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-display text-lg text-primary">
                            {euro(item.price)}
                          </span>
                        </div>
                        {item.desc && (
                          <>
                            <p className="mt-3 text-[10px] tracking-[0.14em] text-primary/80 uppercase">
                              {copy.ingredients}
                            </p>
                            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                              {item.desc}
                            </p>
                          </>
                        )}
                        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                          <span className="text-xs text-muted-foreground">
                            {quantity > 0
                              ? `${quantity} × ${euro(item.price)}`
                              : lang === "en"
                                ? "Choose quantity"
                                : "Menge wählen"}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`${copy.remove}: ${item.name}`}
                              onClick={() => adjust({ ...item, id: itemId }, -1)}
                              disabled={quantity === 0}
                              className="inline-flex size-9 items-center justify-center border border-border transition-colors hover:border-primary hover:text-primary disabled:opacity-30"
                            >
                              <Minus className="size-4" />
                            </button>
                            <span
                              aria-live="polite"
                              className="w-6 text-center text-sm tabular-nums"
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`${copy.add}: ${item.name}`}
                              onClick={() => adjust({ ...item, id: itemId }, 1)}
                              className="inline-flex size-9 items-center justify-center border border-primary text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                            >
                              <Plus className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 px-4 sm:bottom-6">
          <Link
            to="/bestellen"
            className="gradient-ember mx-auto flex max-w-xl items-center justify-between gap-4 border border-primary/40 px-5 py-4 text-primary-foreground shadow-premium"
          >
            <span className="flex items-center gap-3">
              <ShoppingBag className="size-5" />
              <span className="text-sm font-medium">
                {copy.cart} · {cartCount}
              </span>
            </span>
            <span className="font-display text-lg">{euro(cartTotal)}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
