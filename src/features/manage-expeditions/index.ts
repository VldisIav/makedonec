"use client";
import { useSyncExternalStore } from "react";

import type { Campaign } from "@/entities/campaign";
import { readStorage, writeStorage } from "@/shared/lib/storage";

const key = "makedonec:campaigns:v1";
const empty: Campaign[] = [];
let cache: string | null = null;
let data: Campaign[] = empty;

function parse(raw: string | null): Campaign[] {
  if (raw === null) return empty;

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Campaign[]) : empty;
  } catch {
    return empty;
  }
}

function read() {
  const raw = readStorage(key);

  if (raw !== cache) {
    cache = raw;
    data = parse(raw);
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
  const next = fn(read());
  writeStorage(key, JSON.stringify(next));

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(key));
  }
}

export function edit(id: string, fn: (c: Campaign) => Campaign) {
  change((items) => items.map((c) => (c.id === id ? fn(c) : c)));
}
