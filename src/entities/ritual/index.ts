import { readStorage, storageKeys, writeStorage } from "@/shared/lib/storage";

export type RitualItem = { id: string; title: string };

type RitualDay = {
  items: RitualItem[];
  checked: string[];
};

const templateKey = "makedonec:ritual-template:v1";
const dayKey = (day: string) => `makedonec:ritual:${day}`;

const defaults: RitualItem[] = [
  { id: "water", title: "Выпить стакан воды" },
  { id: "teeth", title: "Почистить зубы" },
  { id: "shower", title: "Принять душ" },
];

function read(key: string): unknown {
  const raw = readStorage(key);
  if (raw === null) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isItem(value: unknown): value is RitualItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    value.title.trim().length > 0
  );
}

export function readRitualTemplate(): RitualItem[] {
  const saved = read(templateKey);
  return Array.isArray(saved) && saved.every(isItem)
    ? saved
    : defaults.map((item) => ({ ...item }));
}

export function saveRitualTemplate(items: RitualItem[]) {
  writeStorage(templateKey, JSON.stringify(items));
}

export function readRitualDay(day: string): RitualDay & { frozen: boolean } {
  const saved = read(dayKey(day));

  if (
    typeof saved === "object" &&
    saved !== null &&
    "items" in saved &&
    Array.isArray(saved.items) &&
    saved.items.every(isItem) &&
    "checked" in saved &&
    Array.isArray(saved.checked)
  ) {
    const items = saved.items;
    const checked = saved.checked;

    return {
      items,
      checked: items
        .filter(({ id }) => checked.includes(id))
        .map(({ id }) => id),
      frozen: true,
    };
  }

  // Раньше за день сохранялись только ID отмеченных пунктов.
  const legacy = Array.isArray(saved);
  const items = legacy
    ? defaults.map((item) => ({ ...item }))
    : readRitualTemplate();

  return {
    items,
    checked: legacy
      ? items.filter(({ id }) => saved.includes(id)).map(({ id }) => id)
      : [],
    frozen: legacy,
  };
}

export function saveRitualDay(
  day: string,
  items: RitualItem[],
  checked: string[],
) {
  writeStorage(dayKey(day), JSON.stringify({ items, checked }));
}

export function readRitualHistory() {
  const prefix = "makedonec:ritual:";
  const history: Record<string, { checked: number; total: number }> = {};

  for (const key of storageKeys()) {
    if (!key.startsWith(prefix)) continue;

    const day = key.slice(prefix.length);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;

    const entry = readRitualDay(day);
    if (!entry.frozen || entry.items.length === 0) continue;

    history[day] = {
      checked: entry.checked.length,
      total: entry.items.length,
    };
  }

  return history;
}
