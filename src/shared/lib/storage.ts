/**
 * Безопасная обёртка над localStorage.
 *
 * - не падает при SSR (`typeof window === "undefined"`);
 * - не падает, если доступ к хранилищу запрещён или переполнена квота;
 * - если запись в localStorage не удалась, значение остаётся в памяти
 *   до конца жизни вкладки, поэтому интерфейс продолжает работать.
 */

const memory = new Map<string, string>();

function getLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readStorage(key: string): string | null {
  // Если запись уже уходила в память, читаем оттуда: localStorage
  // мог остаться со старым значением или быть недоступным.
  if (memory.has(key)) return memory.get(key) ?? null;

  const storage = getLocalStorage();
  if (!storage) return null;

  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  const storage = getLocalStorage();

  if (storage) {
    try {
      storage.setItem(key, value);
      memory.delete(key);
      return true;
    } catch {
      // Переполнение квоты или запрет записи — уходим в память.
    }
  }

  memory.set(key, value);
  return false;
}

export function removeStorage(key: string): boolean {
  memory.delete(key);

  const storage = getLocalStorage();
  if (!storage) return false;

  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function storageKeys(): string[] {
  const keys: string[] = [];
  const storage = getLocalStorage();

  if (storage) {
    try {
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        if (key !== null) keys.push(key);
      }
    } catch {
      // Частичный список лучше, чем падение страницы.
    }
  }

  for (const key of memory.keys()) {
    if (!keys.includes(key)) keys.push(key);
  }

  return keys;
}
