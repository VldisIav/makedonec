"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { CampaignProvider } from "@/features/manage-campaign";
import { RankCard } from "../rank-card";
import { AttackTimer } from "@/widgets/attack-timer";
const links = [
  ["/inbox", "Входящие"],
  ["/stats", "Статистика"],
  ["/achievements", "Достижения"],
  ["/profile", "Профиль"],
] as const;

function Sidebar() {
  const path = usePathname();

  return (
    <aside className="border-b border-stone-800 bg-[#15110f] p-5 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0">
      <Link
        href="/"
        aria-label="Makedonec — текущие задачи"
        aria-current={path === "/" ? "page" : undefined}
        className="group flex w-fit cursor-pointer items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6a06f]"
      >
        <span className="relative size-14 shrink-0 overflow-hidden rounded-full border border-[#92633d] bg-[#2a1b11] shadow-[0_0_18px_#d6a06f26] motion-safe:transition-shadow group-hover:shadow-[0_0_24px_#ff621d44]">
          <Image
            src="/brand/македонский1.jpg"
            alt=""
            fill
            sizes="56px"
            className="origin-[53%_30%] scale-[1.85] object-cover"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_9px_#160d08aa]"
          />
        </span>

        <span className="min-w-0">
          <span className="block text-[10px] uppercase tracking-[0.2em] text-[#cbb39e]">
            Журнал кампании
          </span>
          <span className="block font-serif text-2xl leading-tight text-[#ead3ba] transition-colors group-hover:text-[#ff9b5e]">
            Makedonec
          </span>
        </span>
      </Link>

      <RankCard />

      <nav aria-label="Разделы" className="flex flex-wrap gap-2 md:flex-col">
        {links.map(([href, label]) => {
          const active = path === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`cursor-pointer rounded-lg px-3 py-2 ${
                active
                  ? "bg-accent/10 text-accent"
                  : "text-stone-300 hover:bg-stone-800"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-5 border-t border-[#453227] pt-4">
        <AttackTimer />
      </div>
    </aside>
  );
}
const veilKey = "makedonec:veil:v1";

function useVeil() {
  // Пока проверяем состояние вкладки, не показываем незаблюренный экран.
  const [veiled, setVeiled] = useState<boolean | null>(null);

  useEffect(() => {
    let hidden = false;

    try {
      hidden = sessionStorage.getItem(veilKey) === "1";
    } catch {
      // Без хранилища сочетание всё равно работает до обновления.
    }

    const initial = window.setTimeout(() => setVeiled(hidden), 0);

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.repeat ||
        event.isComposing ||
        !event.altKey ||
        !event.shiftKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.code !== "KeyM"
      ) {
        return;
      }

      event.preventDefault();
      window.clearTimeout(initial);
      hidden = !hidden;

      if (hidden) {
        // Ритуал открыт через dialog и находится поверх обычной страницы.
        document
          .querySelectorAll<HTMLDialogElement>("dialog[open]")
          .forEach((dialog) => dialog.close());
      }

      setVeiled(hidden);

      try {
        sessionStorage.setItem(veilKey, hidden ? "1" : "0");
      } catch {
        // Состояние уже изменилось; просто не переживёт обновление.
      }
    }

    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      window.clearTimeout(initial);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return veiled;
}

export function CampaignShell({ children }: { children: ReactNode }) {
  const veiled = useVeil();
  return (
    <CampaignProvider>
      <div
        inert={veiled !== false}
        className={`min-h-screen md:grid md:grid-cols-[250px_minmax(0,1fr)] ${
          veiled === null
            ? "invisible"
            : veiled
              ? "pointer-events-none select-none opacity-60 blur-sm"
              : ""
        }`}
      >
        <Suspense
          fallback={
            <aside
              aria-hidden="true"
              className=" md:overflow-y-auto hidden border-r border-stone-800 bg-[#15110f] md:sticky md:top-0 md:block md:h-screen"
            />
          }
        >
          <Sidebar />
        </Suspense>
        <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 md:py-12">
          {children}
        </main>
      </div>
    </CampaignProvider>
  );
}
