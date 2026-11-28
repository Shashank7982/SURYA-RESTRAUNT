export type CartLine = { menuItemId: string; name: string; price: number; quantity: number };

const CART_KEY = "surya-order-cart";

export function readCart(): CartLine[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(CART_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter(
      (line): line is CartLine =>
        typeof line?.menuItemId === "string" &&
        typeof line?.name === "string" &&
        Number.isFinite(line?.price) &&
        Number.isInteger(line?.quantity) &&
        line.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function writeCart(cart: CartLine[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // The in-memory cart remains usable if browser storage is unavailable.
  }
}
