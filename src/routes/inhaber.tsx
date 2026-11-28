import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BarChart3, ChefHat, ShoppingBag, Users } from "lucide-react";
import { toast } from "sonner";
import { StaffAccess } from "@/components/StaffAccess";
import { useLang } from "@/i18n/LanguageProvider";
import { createStaff, getOwnerAnalytics, getStaffUsers } from "@/lib/backend/functions";

export const Route = createFileRoute("/inhaber")({ component: OwnerPage });
type Dashboard = {
  today: { revenue: number; orders: number };
  month: { revenue: number; orders: number };
  kitchenQueue: number;
  topItems: Array<{ name: string; quantity: number; revenue: number }>;
  dataSource: "demo" | "mongodb";
  generatedAt: string;
};
type Staff = { id: string; name: string; email: string; role: string; active: boolean };
const field =
  "w-full border border-input bg-surface/60 px-4 py-3 text-sm outline-none focus:border-primary";
const euro = (value: number) => `€ ${value.toFixed(2)}`;

function OwnerPage() {
  const { lang } = useLang();
  const copy =
    lang === "en"
      ? {
          workspace: "Owner workspace", title: "Restaurant performance", todaySales: "Today sales",
          monthSales: "Month sales", queue: "Kitchen queue", activeStaff: "Active staff",
          completedOrders: "completed orders", pendingOrders: "Orders not yet completed",
          staffAccounts: "Configured staff accounts", bestSellers: "Best-selling dishes this month",
          dish: "Dish", sold: "Sold", revenue: "Revenue", noOrders: "Completed orders will appear here.",
          staff: "Staff accounts", name: "Name", email: "Email", role: "Role", create: "Create staff account",
          createInfo: "The owner controls who can use the kitchen and operations workspaces.",
          temporaryPassword: "Temporary password", kitchen: "Kitchen", manager: "Manager", editor: "Content editor",
          createAccount: "Create account", loadError: "Owner data could not be loaded.",
          created: "Staff account created.", createError: "Could not create staff account.",
          loadingData: "Loading dashboard data…",
          demoData: "Demo data only — orders are stored in memory, not MongoDB.",
          liveData: "Live data from MongoDB", updated: "Updated",
        }
      : {
          workspace: "Inhaberbereich", title: "Restaurantübersicht", todaySales: "Umsatz heute",
          monthSales: "Umsatz im Monat", queue: "Küchenwarteschlange", activeStaff: "Aktive Mitarbeiter",
          completedOrders: "abgeschlossene Bestellungen", pendingOrders: "Noch nicht abgeschlossene Bestellungen",
          staffAccounts: "Eingerichtete Mitarbeiterkonten", bestSellers: "Meistverkaufte Gerichte diesen Monat",
          dish: "Gericht", sold: "Verkauft", revenue: "Umsatz", noOrders: "Abgeschlossene Bestellungen erscheinen hier.",
          staff: "Mitarbeiterkonten", name: "Name", email: "E-Mail", role: "Rolle", create: "Mitarbeiterkonto erstellen",
          createInfo: "Der Inhaber steuert den Zugang zu Küche und Betriebsübersicht.",
          temporaryPassword: "Temporäres Passwort", kitchen: "Küche", manager: "Manager", editor: "Inhaltsbearbeitung",
          createAccount: "Konto erstellen", loadError: "Inhaberdaten konnten nicht geladen werden.",
          created: "Mitarbeiterkonto erstellt.", createError: "Mitarbeiterkonto konnte nicht erstellt werden.",
          loadingData: "Dashboard-Daten werden geladen…",
          demoData: "Nur Demodaten — Bestellungen liegen im Arbeitsspeicher, nicht in MongoDB.",
          liveData: "Live-Daten aus MongoDB", updated: "Aktualisiert",
        };
  const loadDashboard = useServerFn(getOwnerAnalytics);
  const loadStaff = useServerFn(getStaffUsers);
  const addStaff = useServerFn(createStaff);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "kitchen" });
  const refreshing = useRef(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const reload = useCallback(async (showError = true) => {
    if (refreshing.current) return;
    refreshing.current = true;
    try {
      const [nextDashboard, nextStaff] = await Promise.all([loadDashboard(), loadStaff()]);
      setDashboard(nextDashboard);
      setStaff(nextStaff);
      setLastUpdated(new Date());
    } catch (error) {
      if (showError) toast.error(error instanceof Error ? error.message : copy.loadError);
    } finally {
      refreshing.current = false;
    }
  }, [copy.loadError, loadDashboard, loadStaff]);
  useEffect(() => {
    void reload();
    const refreshWhenVisible = () => {
      if (!document.hidden) void reload(false);
    };
    const interval = window.setInterval(refreshWhenVisible, 5_000);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [reload]);
  return (
    <StaffAccess allowedRoles={["owner"]} title={copy.workspace}>
      {() => (
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="eyebrow">{copy.workspace}</p>
          <h1 className="font-display mt-4 text-5xl">{copy.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
            {!dashboard
              ? copy.loadingData
              : dashboard.dataSource === "demo"
                ? copy.demoData
                : copy.liveData}
            {lastUpdated && (
              <>
                {" · "}
                {copy.updated} {lastUpdated.toLocaleTimeString(lang === "en" ? "en-GB" : "de-AT")}
              </>
            )}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              icon={BarChart3}
              label={copy.todaySales}
              value={dashboard ? euro(dashboard.today.revenue) : "-"}
              detail={`${dashboard?.today.orders ?? 0} ${copy.completedOrders}`}
            />
            <Metric
              icon={ShoppingBag}
              label={copy.monthSales}
              value={dashboard ? euro(dashboard.month.revenue) : "-"}
              detail={`${dashboard?.month.orders ?? 0} ${copy.completedOrders}`}
            />
            <Metric
              icon={ChefHat}
              label={copy.queue}
              value={String(dashboard?.kitchenQueue ?? 0)}
              detail={copy.pendingOrders}
            />
            <Metric
              icon={Users}
              label={copy.activeStaff}
              value={String(staff.filter((member) => member.active).length)}
              detail={copy.staffAccounts}
            />
          </div>
          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_24rem]">
            <section>
              <h2 className="font-display text-3xl">{copy.bestSellers}</h2>
              <div className="mt-5 overflow-x-auto border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-surface/60 text-xs uppercase">
                    <tr>
                      <th className="p-3 text-left">{copy.dish}</th>
                      <th className="p-3 text-left">{copy.sold}</th>
                      <th className="p-3 text-left">{copy.revenue}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard?.topItems.map((item) => (
                      <tr key={item.name} className="border-t border-border">
                        <td className="p-3">{item.name}</td>
                        <td className="p-3">{item.quantity}</td>
                        <td className="p-3">{euro(item.revenue)}</td>
                      </tr>
                    ))}
                    {!dashboard?.topItems.length && (
                      <tr>
                        <td className="p-6 text-muted-foreground" colSpan={3}>
                          {copy.noOrders}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <h2 className="font-display mt-12 text-3xl">{copy.staff}</h2>
              <div className="mt-5 overflow-x-auto border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-surface/60 text-xs uppercase">
                    <tr>
                      <th className="p-3 text-left">{copy.name}</th>
                      <th className="p-3 text-left">{copy.email}</th>
                      <th className="p-3 text-left">{copy.role}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((member) => (
                      <tr key={member.id} className="border-t border-border">
                        <td className="p-3">{member.name}</td>
                        <td className="p-3">{member.email}</td>
                        <td className="p-3 capitalize">{member.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <aside className="h-fit border border-border p-6">
              <h2 className="font-display text-2xl">{copy.create}</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                {copy.createInfo}
              </p>
              <form
                className="mt-6 grid gap-3"
                onSubmit={async (event) => {
                  event.preventDefault();
                  try {
                    await addStaff({
                      data: {
                        ...form,
                        role: form.role as "manager" | "kitchen" | "editor",
                      },
                    });
                    setForm({ name: "", email: "", password: "", role: "kitchen" });
                    await reload();
                    toast.success(copy.created);
                  } catch (error) {
                    toast.error(
                      error instanceof Error ? error.message : copy.createError,
                    );
                  }
                }}
              >
                <input
                  className={field}
                  required
                  placeholder={copy.name}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
                <input
                  className={field}
                  required
                  type="email"
                  pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
                  placeholder={copy.email}
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
                <input
                  className={field}
                  required
                  minLength={8}
                  pattern="(?=.*[A-Z]).{8,}"
                  title="At least 8 characters, including one uppercase letter."
                  type="password"
                  placeholder={copy.temporaryPassword}
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
                <select
                  className={field}
                  value={form.role}
                  onChange={(event) => setForm({ ...form, role: event.target.value })}
                >
                  <option value="kitchen">{copy.kitchen}</option>
                  <option value="manager">{copy.manager}</option>
                  <option value="editor">{copy.editor}</option>
                </select>
                <button className="gradient-ember px-5 py-4 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase">
                  {copy.createAccount}
                </button>
              </form>
            </aside>
          </div>
        </div>
      )}
    </StaffAccess>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof BarChart3;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="border border-border p-5">
      <Icon className="size-5 text-primary" />
      <p className="mt-5 text-xs tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
      <p className="font-display mt-2 text-3xl">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
    </article>
  );
}
