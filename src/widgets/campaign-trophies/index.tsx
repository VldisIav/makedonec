"use client";

import { useEffect, useState } from "react";
import { today } from "@/entities/campaign";
import { getUnlockedTrophies, trophies } from "@/entities/trophy";
import { useCampaigns } from "@/features/manage-expeditions";

export function CampaignTrophies() {
  const campaigns = useCampaigns();
  const [day, setDay] = useState("");

  useEffect(() => {
    const sync = () => setDay(today());
    const initial = window.setTimeout(sync, 0);
    const interval = window.setInterval(sync, 30_000);
    window.addEventListener("focus", sync);

    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      window.removeEventListener("focus", sync);
    };
  }, []);

  if (!day) return null;

  const unlocked = getUnlockedTrophies(campaigns, day);

  return (
    <section className="space-y-3" aria-labelledby="campaign-trophies-heading">
      <h2 id="campaign-trophies-heading" className="font-serif text-2xl">
        Трофеи походов
      </h2>

      <ul className="grid gap-3 sm:grid-cols-2">
        {trophies.map((trophy) => {
          const earned = unlocked.has(trophy.id);

          return (
            <li
              key={trophy.id}
              className={`rounded-xl border bg-[#211710] p-4 ${
                earned ? "border-[#92633d]" : "border-[#453227]"
              }`}
            >
              <p className="text-xs uppercase tracking-widest text-[#d6a06f]">
                {earned ? "Получен" : "Не открыт"}
              </p>
              <h3 className="mt-2 font-serif text-xl text-[#f6e6d5]">
                {trophy.title}
              </h3>
              <p className="mt-1 text-sm text-[#cfb7a4]">
                {trophy.description}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
