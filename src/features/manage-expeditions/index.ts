"use client";
import { useSyncExternalStore } from "react";

import type { Campaign } from "@/entities/campaign";
const key = "makedonec:campaigns:v1";
const empty: Campaign[] = [];
let cache: string | null = null,
  data = empty;
function read() {
  const raw = localStorage.getItem(key);
  if (raw !== cache) {
    cache = raw;
    try {
      data = raw ? JSON.parse(raw) : empty;
    } catch {
      data = empty;
    }
  }
  return data;
}
function subscribe(fn: () => void) {
  window.addEventListener(key, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(key, fn);
    window.removeEventListener("storage", fn);
  };
}
export function useCampaigns() {
  return useSyncExternalStore(subscribe, read, () => empty);
}
export function change(fn: (items: Campaign[]) => Campaign[]) {
  localStorage.setItem(key, JSON.stringify(fn(read())));
  window.dispatchEvent(new Event(key));
}
export function edit(id: string, fn: (c: Campaign) => Campaign) {
  change((items) => items.map((c) => (c.id === id ? fn(c) : c)));
}
