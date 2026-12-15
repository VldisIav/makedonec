"use client";

import { achievements } from "@/entities/achievement";
import { useCampaign } from "@/features/manage-campaign";
import { Heading } from "@/shared/ui";
import { CampaignTrophies } from "@/widgets/campaign-trophies";
import { countCompletedTasks } from "@/entities/quest/count-completed-tasks";
import { useCampaigns } from "@/features/manage-expeditions";

export function Achievements() {
  const { quests } = useCampaign();
  const campaigns = useCampaigns();
  const completed = countCompletedTasks(quests, campaigns);
  const unlocked = achievements.filter((item) => completed >= item.goal).length;

  return (
    <>
      <Heading label="Кампания / Трофеи">Достижения</Heading>

      <div className="mt-5 space-y-8 pb-6">
        <CampaignTrophies />

        <section
          aria-labelledby="task-achievements-heading"
          className="space-y-4 border-t border-[#453227] pt-6"
        >
          <div>
            <h2
              id="task-achievements-heading"
              className="font-serif text-2xl text-[#f6e6d5]"
            >
              За выполненные задачи
            </h2>
            <p className="mt-1 text-sm tabular-nums text-[#cfb7a4]">
              Открыто {unlocked} из {achievements.length} · Выполнено задач:{" "}
              {completed}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {achievements.map((item) => {
              const earned = completed >= item.goal;
              const count = Math.min(completed, item.goal);

              return (
                <article
                  key={item.goal}
                  className={`flex min-w-0 flex-col rounded-2xl border p-5 ${
                    earned
                      ? "border-[#9f704a] bg-linear-to-br from-[#412b1d] to-[#201711]"
                      : "border-[#49382c] bg-[#201711]"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span
                      aria-hidden="true"
                      className="grid size-12 shrink-0 place-items-center rounded-full border border-[#77543b] bg-[#302016] font-serif text-lg text-[#e8b684]"
                    >
                      {item.mark}
                    </span>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs ${
                        earned
                          ? "border-[#92633d] bg-[#38251b] text-[#f4bd8e]"
                          : "border-[#49382c] text-[#cfb7a4]"
                      }`}
                    >
                      {earned ? "Открыто" : "В процессе"}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl text-[#f6e6d5]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#cfb7a4]">
                    {item.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <p className="text-sm tabular-nums text-[#e6ceba]">
                      {count} / {item.goal}
                    </p>
                    <progress
                      className="mt-1 block w-full accent-[#d6a06f]"
                      value={count}
                      max={item.goal}
                      aria-label={item.title}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
