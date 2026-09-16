"use client";

import { useCallback, useSyncExternalStore } from 'react';

// Az árkalkulátor kosara: katalógus-azonosító → mennyiség.
// A böngészőfül bezárásáig megmarad (sessionStorage), így frissítés és a vissza gomb után sem vész el.
// Személyes adat nem kerül bele, csak a kiválasztott tételek.

export type Cart = Record<string, number>;

const STORAGE_KEY = 'fixn-kosar';
const EMPTY: Cart = {};
const MAX_QUANTITY = 1000;

// A useSyncExternalStore ugyanazt az objektumot várja, amíg a tartalom nem változik
let cache: { raw: string | null; cart: Cart } = { raw: null, cart: EMPTY };
const listeners = new Set<() => void>();

// Csak az érvényes, pozitív egész mennyiségeket fogadjuk el (a tárolt érték kézzel is módosítható)
function parse(raw: string | null): Cart {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return EMPTY;

    const cart: Cart = {};
    for (const [id, quantity] of Object.entries(value)) {
      if (id.length <= 50 && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY) {
        cart[id] = quantity;
      }
    }
    return cart;
  } catch {
    return EMPTY;
  }
}

function readCart(): Cart {
  let raw: string | null;
  try {
    raw = window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    // Letiltott tárhely (pl. privát mód egyes böngészőkben): a memóriában tartott kosárral dolgozunk
    return cache.cart;
  }
  if (raw !== cache.raw) cache = { raw, cart: parse(raw) };
  return cache.cart;
}

function writeCart(cart: Cart) {
  const raw = Object.keys(cart).length > 0 ? JSON.stringify(cart) : null;
  try {
    if (raw) window.sessionStorage.setItem(STORAGE_KEY, raw);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // A memóriában tartott kosár ettől még frissül
  }
  cache = { raw, cart };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const subscribeNever = () => () => {};
const getServerCart = () => EMPTY;

export function useCart() {
  const cart = useSyncExternalStore(subscribe, readCart, getServerCart);
  // A szerveren és a hidratálás pillanatában még nem ismerjük a tárolt kosarat
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);

  const setQuantity = useCallback((id: string, quantity: number) => {
    const next = { ...readCart() };
    const clamped = Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity)));
    if (clamped === 0) delete next[id];
    else next[id] = clamped;
    writeCart(next);
  }, []);

  const clear = useCallback(() => writeCart(EMPTY), []);

  return { cart, hydrated, setQuantity, clear };
}
