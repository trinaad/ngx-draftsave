import { DestroyRef, WritableSignal, effect, inject, signal, untracked } from '@angular/core';

const SENSITIVE = /password|passwd|secret|token|card_?number|cvv|^(otp|pin)$/i;

export interface DraftSignalOptions {
  exclude?: string[];
  debounce?: number;
  expiryDays?: number;
  storage?: 'local' | 'session';
}

/** Autosaves a signal, such as a Signal Forms model. Call it in an injection context. */
export function draftSignal<T extends object>(
  model: WritableSignal<T>,
  key: string,
  options: DraftSignalOptions = {},
) {
  const { exclude = [], debounce = 500, expiryDays = 7, storage = 'local' } = options;
  const store = () => (storage === 'session' ? sessionStorage : localStorage);
  const serialize = (value: T) =>
    JSON.stringify(value, (k, v) => (SENSITIVE.test(k) || exclude.includes(k) ? undefined : v));

  const restored = signal(false);
  const initial = serialize(untracked(model));
  let cleared = initial;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  const remove = () => {
    try {
      store().removeItem(key);
    } catch {}
  };

  try {
    const raw = store().getItem(key);
    if (raw) {
      const { time, value } = JSON.parse(raw) ?? {};
      if (!Number.isFinite(time) || !isObject(value) !== !isObject(untracked(model))) remove();
      else if (Date.now() - time > expiryDays * 86_400_000) remove();
      else {
        model.set(merge(untracked(model), value) as T);
        restored.set(true);
      }
    }
  } catch {}

  const save = () => {
    stop();
    try {
      const data = serialize(untracked(model));
      // Nothing worth keeping if it matches the start or the cleared state.
      if (data === initial || data === cleared) remove();
      else store().setItem(key, `{"time":${Date.now()},"value":${data}}`);
    } catch {}
  };
  const flush = () => {
    if (timer !== undefined) save();
  };

  let first = true;
  effect(() => {
    model();
    if (first) {
      first = false;
      return;
    }
    stop();
    timer = setTimeout(save, debounce);
  });

  const browser = typeof window !== 'undefined';
  if (browser) window.addEventListener('pagehide', flush);
  inject(DestroyRef).onDestroy(() => {
    flush();
    if (browser) window.removeEventListener('pagehide', flush);
  });

  return {
    restored: restored.asReadonly(),
    flush,
    /** Removes the draft, for example after a successful submit. */
    clear() {
      stop();
      cleared = serialize(untracked(model));
      restored.set(false);
      remove();
    },
  };
}

/** Lays saved values over the current ones, so excluded fields keep their defaults. */
function merge(current: unknown, saved: unknown): unknown {
  if (!isObject(current) || !isObject(saved)) return saved;
  const out: Record<string, unknown> = { ...current };
  for (const k of Object.keys(saved)) out[k] = merge(current[k], saved[k]);
  return out;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
