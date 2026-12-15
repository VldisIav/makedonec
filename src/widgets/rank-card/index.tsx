"use client";
import { rankProgress } from "@/entities/rank";
import { XP } from "@/entities/quest";
import { useCampaign } from "@/features/manage-campaign";
import { useCampaigns } from "@/features/manage-expeditions";
import { countCompletedTasks } from "@/entities/quest/count-completed-tasks";

export function RankCard() {
  const { name, quests } = useCampaign();
  const campaigns = useCampaigns();
  const count = countCompletedTasks(quests, campaigns);
  const xp = count * XP;
  const rank = rankProgress(xp);
  return (
    <div className="my-6 rounded-xl border border-[#50392a] bg-[#211710] p-4">
      <p className="[overflow-wrap:anywhere]">{name}</p>
      <p className="mt-1 text-sm text-[#e6b283]">
        {rank.rank} · Уровень {rank.level}
      </p>
      <div className="mt-3 flex flex-wrap justify-between gap-1 text-xs text-[#cfb7a4]">
        <span>{xp} XP всего</span>
        <span>
          {rank.current} / {rank.cost} XP
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Опыт до следующего уровня"
        aria-valuemin={0}
        aria-valuemax={rank.cost}
        aria-valuenow={rank.current}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#483124]"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-[#ff621d] to-[#e8b684] motion-safe:transition-[width]"
          style={{ width: `${rank.percent}%` }}
        />
      </div>
    </div>
  );
}
