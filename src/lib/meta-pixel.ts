// ============================================================================
// Meta (Facebook) Pixel — loads fbevents.js once a Pixel ID is configured in
// Admin → Settings → Meta Pixel, and exposes small typed helpers for the
// standard e-commerce events. Every helper is a safe no-op until the pixel is
// initialised (pixel disabled, SSR, admin pages, ad-blockers).
// ============================================================================

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: unknown;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let initialisedPixelId: string | null = null;

const CURRENCY = "INR";

/** Injects the official Meta Pixel base code and calls fbq('init'). Idempotent. */
export function initMetaPixel(pixelId: string): boolean {
  if (typeof window === "undefined") return false;
  const id = String(pixelId || "").replace(/\D/g, "");
  if (!id) return false;
  if (initialisedPixelId === id) return true;

  if (!window.fbq) {
    const n: Fbq = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue!.push(args);
    } as Fbq;
    window.fbq = n;
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  window.fbq("init", id);
  initialisedPixelId = id;
  return true;
}

export const isMetaPixelActive = () => initialisedPixelId !== null && typeof window !== "undefined" && !!window.fbq;

function track(event: string, params?: Record<string, unknown>, eventId?: string) {
  if (!isMetaPixelActive()) return;
  try {
    if (eventId) window.fbq!("track", event, params ?? {}, { eventID: eventId });
    else if (params) window.fbq!("track", event, params);
    else window.fbq!("track", event);
  } catch {
    /* never let analytics break the store */
  }
}

const toNumber = (v: unknown) =>
  typeof v === "number" ? v : parseFloat(String(v ?? "0").replace(/[^0-9.]/g, "")) || 0;

export interface PixelItem {
  id: string | number;
  price: unknown;
  quantity?: number;
  title?: string;
  category?: string;
}

const contentsOf = (items: PixelItem[]) =>
  items.map((it) => ({ id: String(it.id), quantity: it.quantity ?? 1, item_price: toNumber(it.price) }));

export const trackPageView = () => track("PageView");

export const trackViewContent = (item: PixelItem) =>
  track("ViewContent", {
    content_ids: [String(item.id)],
    content_name: item.title,
    content_category: item.category,
    content_type: "product",
    contents: contentsOf([item]),
    value: toNumber(item.price),
    currency: CURRENCY,
  });

export const trackAddToCart = (item: PixelItem) =>
  track("AddToCart", {
    content_ids: [String(item.id)],
    content_name: item.title,
    content_type: "product",
    contents: contentsOf([item]),
    value: toNumber(item.price) * (item.quantity ?? 1),
    currency: CURRENCY,
  });

export const trackInitiateCheckout = (items: PixelItem[], value: number) =>
  track("InitiateCheckout", {
    content_ids: items.map((i) => String(i.id)),
    content_type: "product",
    contents: contentsOf(items),
    num_items: items.reduce((n, i) => n + (i.quantity ?? 1), 0),
    value,
    currency: CURRENCY,
  });

/** `orderId` is sent as eventID so a future Conversions API event can be de-duplicated. */
export const trackPurchase = (items: PixelItem[], value: number, orderId?: string) =>
  track(
    "Purchase",
    {
      content_ids: items.map((i) => String(i.id)),
      content_type: "product",
      contents: contentsOf(items),
      num_items: items.reduce((n, i) => n + (i.quantity ?? 1), 0),
      value,
      currency: CURRENCY,
    },
    orderId ? `purchase-${orderId}` : undefined
  );
