'use client';
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { Quest } from '@/entities/quest';
type Data = { name: string; quests: Quest[] };
const initial: Data = { name: 'Македонец', quests: [] };
const key = 'makedonec:v1';
const event = 'makedonec:change';
let memory: string | null = null;
let memoryOnly = false;
let cached: string | null = null;
let snapshot = initial;
function getSnapshot() {
  let raw = memory;
  if (!memoryOnly) try { raw = localStorage.getItem(key); } catch { memoryOnly = true; }
  if (raw !== cached) {
    cached = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      snapshot = parsed && typeof parsed.name === 'string' && Array.isArray(parsed.quests) ? parsed : initial;
    } catch { snapshot = initial; }
  }
  return snapshot;
}
function subscribe(listener: () => void) {
  window.addEventListener(event, listener);
  window.addEventListener('storage', listener);
  return () => { window.removeEventListener(event, listener); window.removeEventListener('storage', listener); };
}
function update(fn: (data: Data) => Data) {
  memory = JSON.stringify(fn(getSnapshot()));
  try { localStorage.setItem(key, memory); memoryOnly = false; } catch { memoryOnly = true; }
  window.dispatchEvent(new Event(event));
}
const actions = {
  add(title: string) {
    if (!title.trim()) return;
    update(data => ({ ...data, quests: [...data.quests, { id: crypto.randomUUID(), title: title.trim(), createdAt: new Date().toISOString(), completedAt: null }] }));
  },
  complete(id: string) {
    update(data => ({ ...data, quests: data.quests.map(q => q.id === id && !q.completedAt ? { ...q, completedAt: new Date().toISOString() } : q) }));
  },
  rename(name: string) {
    if (name.trim()) update(data => ({ ...data, name: name.trim() }));
  },
};
const Context = createContext<Data>(initial);
export function CampaignProvider({ children }: { children: ReactNode }) {
  const data = useSyncExternalStore(subscribe, getSnapshot, () => initial);
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useCampaign() {
  const data = useContext(Context);
  return { ...data, ...actions, completed: data.quests.filter(q => q.completedAt).length };
}
