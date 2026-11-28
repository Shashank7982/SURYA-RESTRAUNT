import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { StaffAccess } from "@/components/StaffAccess";
import { useLang } from "@/i18n/LanguageProvider";
import {
  getAdminReservations,
  getOperationsOrders,
  setOrderStatus,
  setReservationStatus,
} from "@/lib/backend/functions";

export const Route = createFileRoute("/betrieb")({ component: OperationsPage });
type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  tableNumber: string | null;
  pickupDate: string;
  pickupTime: string;
  total: number;
  status: string;
};
type Reservation = {
  id: string;
  name: string;
  date: string;
  time: string;
  guests: number;
  status: string;
};

const nextOrderStates: Record<
  string,
  Array<"accepted" | "preparing" | "ready" | "completed" | "cancelled">
> = {
  new: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

function OperationsPage() {
  const { lang } = useLang();
  const copy =
    lang === "en"
      ? {
          eyebrow: "Operations",
          title: "Service desk",
          orders: "Orders",
          reservations: "Reservations",
          order: "Order",
          pickup: "Pickup",
          table: "Table",
          total: "Total",
          status: "Status",
          guest: "Guest",
          when: "When",
          guests: "Guests",
          loadError: "Operations data could not be loaded.",
          updateError: "Update failed.",
        }
      : {
          eyebrow: "Betrieb",
          title: "Serviceübersicht",
          orders: "Bestellungen",
          reservations: "Reservierungen",
          order: "Bestellung",
          pickup: "Abholung",
          table: "Tisch",
          total: "Gesamt",
          status: "Status",
          guest: "Gast",
          when: "Zeitpunkt",
          guests: "Gäste",
          loadError: "Betriebsdaten konnten nicht geladen werden.",
          updateError: "Aktualisierung fehlgeschlagen.",
        };
  const loadOrders = useServerFn(getOperationsOrders);
  const loadReservations = useServerFn(getAdminReservations);
  const updateOrder = useServerFn(setOrderStatus);
  const updateReservation = useServerFn(setReservationStatus);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const reload = useCallback(async () => {
    try {
      const [nextOrders, nextReservations] = await Promise.all([
        loadOrders(),
        loadReservations({ data: {} }),
      ]);
      setOrders(nextOrders);
      setReservations(nextReservations);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.loadError);
    }
  }, [copy.loadError, loadOrders, loadReservations]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return (
    <StaffAccess allowedRoles={["owner", "manager"]} title={copy.eyebrow}>
      {(staff) => (
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="font-display mt-4 text-5xl">{copy.title}</h1>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section>
              <h2 className="font-display text-3xl">{copy.orders}</h2>
              <div className="mt-5 overflow-x-auto border border-border">
                <table className="w-full min-w-150 text-sm">
                  <thead className="bg-surface/60 text-xs uppercase">
                    <tr>
                      <th className="p-3 text-left">{copy.order}</th>
                      <th className="p-3 text-left">{copy.pickup}</th>
                      <th className="p-3 text-left">{copy.table}</th>
                      <th className="p-3 text-left">{copy.total}</th>
                      <th className="p-3 text-left">{copy.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-t border-border">
                        <td className="p-3">
                          <b>{order.orderNumber}</b>
                          <br />
                          {order.customerName}
                        </td>
                        <td className="p-3">
                          {order.pickupDate}
                          <br />
                          {order.pickupTime}
                        </td>
                        <td className="p-3">{order.tableNumber ?? "—"}</td>
                        <td className="p-3">€ {order.total.toFixed(2)}</td>
                        <td className="p-3">
                          <OrderStatusSelect
                            order={order}
                            choices={nextOrderStates[order.status] ?? []}
                            updateOrder={updateOrder}
                            reload={reload}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <section>
              <h2 className="font-display text-3xl">{copy.reservations}</h2>
              <div className="mt-5 overflow-x-auto border border-border">
                <table className="w-full min-w-140 text-sm">
                  <thead className="bg-surface/60 text-xs uppercase">
                    <tr>
                      <th className="p-3 text-left">{copy.guest}</th>
                      <th className="p-3 text-left">{copy.when}</th>
                      <th className="p-3 text-left">{copy.guests}</th>
                      <th className="p-3 text-left">{copy.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((reservation) => (
                      <tr key={reservation.id} className="border-t border-border">
                        <td className="p-3">
                          <b>{reservation.name}</b>
                        </td>
                        <td className="p-3">
                          {reservation.date}
                          <br />
                          {reservation.time}
                        </td>
                        <td className="p-3">{reservation.guests}</td>
                        <td className="p-3">
                          <select
                            value={reservation.status}
                            onChange={async (event) => {
                              try {
                                await updateReservation({
                                  data: {
                                    reservationId: reservation.id,
                                    status: event.target.value as
                                      | "confirmed"
                                      | "declined"
                                      | "seated"
                                      | "completed"
                                      | "cancelled_by_staff"
                                      | "no_show",
                                  },
                                });
                                await reload();
                              } catch (error) {
                                toast.error(
                                  error instanceof Error ? error.message : copy.updateError,
                                );
                              }
                            }}
                            className="border border-input bg-background px-2 py-2"
                          >
                            <option value={reservation.status}>{reservation.status}</option>
                            {[
                              "confirmed",
                              "declined",
                              "seated",
                              "completed",
                              "cancelled_by_staff",
                              "no_show",
                            ]
                              .filter((status) => status !== reservation.status)
                              .map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}
    </StaffAccess>
  );
}

function OrderStatusSelect({
  order,
  choices,
  updateOrder,
  reload,
}: {
  order: Order;
  choices: Array<"accepted" | "preparing" | "ready" | "completed" | "cancelled">;
  updateOrder: (input: {
    data: {
      orderId: string;
      status: "accepted" | "preparing" | "ready" | "completed" | "cancelled";
    };
  }) => Promise<unknown>;
  reload: () => Promise<void>;
}) {
  const { lang } = useLang();
  const labels: Record<string, string> =
    lang === "en"
      ? { new: "New", accepted: "Accepted", preparing: "Preparing", ready: "Ready", completed: "Completed", cancelled: "Cancelled" }
      : { new: "Neu", accepted: "Angenommen", preparing: "In Zubereitung", ready: "Abholbereit", completed: "Abgeschlossen", cancelled: "Storniert" };
  const updateError = lang === "en" ? "Order update failed." : "Bestellung konnte nicht aktualisiert werden.";
  if (!choices.length) return <span>{labels[order.status] ?? order.status}</span>;
  return (
    <select
      defaultValue=""
      onChange={async (event) => {
        if (!event.target.value) return;
        try {
          await updateOrder({
            data: {
              orderId: order.id,
              status: event.target.value as
                "accepted" | "preparing" | "ready" | "completed" | "cancelled",
            },
          });
          await reload();
        } catch (error) {
          toast.error(error instanceof Error ? error.message : updateError);
        }
      }}
      className="border border-input bg-background px-2 py-2 capitalize"
    >
      <option value="">{labels[order.status] ?? order.status}</option>
      {choices.map((status) => (
        <option key={status} value={status}>
          {labels[status] ?? status}
        </option>
      ))}
    </select>
  );
}
