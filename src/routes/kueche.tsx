import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { StaffAccess } from "@/components/StaffAccess";
import { getKitchenOrders, setOrderStatus } from "@/lib/backend/functions";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/kueche")({ component: KitchenPage });

type KitchenOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  tableNumber: string | null;
  pickupDate: string;
  pickupTime: string;
  items: Array<{ name: string; quantity: number }>;
  total: number;
  status: string;
  note: string | null;
};
const columns = ["new", "accepted", "preparing", "ready"] as const;
const nextStatus: Record<(typeof columns)[number], string> = {
  new: "accepted",
  accepted: "preparing",
  preparing: "ready",
  ready: "completed",
};
function KitchenPage() {
  const { lang } = useLang();
  const copy =
    lang === "en"
      ? {
          eyebrow: "Kitchen view",
          title: "Live orders",
          refresh: "The board refreshes automatically every 30 seconds.",
          titles: {
            new: "Current order",
            accepted: "Start preparing",
            preparing: "Prepared",
            ready: "Ready for pickup",
          },
          actions: {
            new: "Accept",
            accepted: "Start preparing",
            preparing: "Mark ready",
            ready: "Complete",
          },
          note: "Note",
          table: "Table",
          handover: "Waiting for a manager to hand this order over.",
          loadError: "Orders could not be loaded.",
          updateError: "Order update failed.",
        }
      : {
          eyebrow: "Küchenansicht",
          title: "Live-Bestellungen",
          refresh: "Das Board wird alle 30 Sekunden automatisch aktualisiert.",
          titles: {
            new: "Aktuelle Bestellung",
            accepted: "Zubereitung starten",
            preparing: "Zubereitet",
            ready: "Abholbereit",
          },
          actions: {
            new: "Annehmen",
            accepted: "Zubereitung starten",
            preparing: "Fertig melden",
            ready: "Abschließen",
          },
          note: "Hinweis",
          table: "Tisch",
          handover: "Wartet auf die Übergabe durch einen Manager.",
          loadError: "Bestellungen konnten nicht geladen werden.",
          updateError: "Bestellung konnte nicht aktualisiert werden.",
        };
  const loadOrders = useServerFn(getKitchenOrders);
  const updateStatus = useServerFn(setOrderStatus);
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const reload = useCallback(async () => {
    try {
      setOrders(await loadOrders());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.loadError);
    }
  }, [copy.loadError, loadOrders]);
  useEffect(() => {
    void reload();
    const timer = window.setInterval(() => void reload(), 30_000);
    return () => window.clearInterval(timer);
  }, [reload]);
  return (
    <StaffAccess allowedRoles={["owner", "manager", "kitchen"]} title="Kitchen board">
      {(staff) => (
        <div className="mx-auto max-w-[1600px] px-4 py-14 sm:px-6">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="font-display mt-4 text-5xl">{copy.title}</h1>
          <p className="mt-3 text-muted-foreground">{copy.refresh}</p>
          <div className="mt-10 overflow-x-auto pb-3">
            <div className="grid min-w-[1100px] grid-cols-4 gap-5">
              {columns.map((column) => (
                <section key={column} className="min-h-96 bg-surface/40 p-4">
                  <h2 className="text-sm font-semibold tracking-[0.18em] uppercase">
                    {copy.titles[column]}{" "}
                    <span className="text-primary">
                      {orders.filter((order) => order.status === column).length}
                    </span>
                  </h2>
                  <div className="mt-4 space-y-4">
                    {orders
                      .filter((order) => order.status === column)
                      .map((order) => (
                        <article key={order.id} className="border border-border bg-background p-4">
                          <div className="flex justify-between gap-4">
                            <b>{order.orderNumber}</b>
                            <span className="text-sm text-primary">{order.pickupTime}</span>
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {order.customerName} · {order.tableNumber ? `${copy.table} ${order.tableNumber}` : order.pickupDate}
                          </p>
                          <ul className="mt-4 space-y-1 text-sm">
                            {order.items.map((item, index) => (
                              <li key={`${order.id}-${index}`}>
                                {item.quantity} × {item.name}
                              </li>
                            ))}
                          </ul>
                          {order.note && (
                            <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                              {copy.note}: {order.note}
                            </p>
                          )}
                          {column === "ready" && staff.role === "kitchen" ? (
                            <p className="mt-5 text-xs text-muted-foreground">{copy.handover}</p>
                          ) : (
                            <button
                              onClick={async () => {
                                try {
                                  await updateStatus({
                                    data: {
                                      orderId: order.id,
                                      status: nextStatus[column] as
                                        "accepted" | "preparing" | "ready" | "completed",
                                    },
                                  });
                                  await reload();
                                } catch (error) {
                                  toast.error(
                                    error instanceof Error ? error.message : copy.updateError,
                                  );
                                }
                              }}
                              className="mt-5 w-full border border-primary px-3 py-3 text-xs tracking-[0.14em] text-primary uppercase"
                            >
                              {copy.actions[column]}
                            </button>
                          )}
                        </article>
                      ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </StaffAccess>
  );
}
