"use client";

import Image from "next/image";
import Link from "next/link";
import type { Task } from "@/entities/campaign";
import {
  getCampaignCover,
  type CampaignCoverId,
} from "@/entities/campaign/covers";
import { dateLabel } from "@/features/add-campaign-task";
import { DeleteCampaignButton } from "./delete-campaign-button";

type ArchivedCampaign = {
  id: string;
  name: string;
  start: string;
  end: string;
  coverId?: CampaignCoverId;
  tasks: (Task & { waiting?: boolean })[];
};

export function CampaignArchive({
  campaigns,
  onDelete,
}: {
  campaigns: ArchivedCampaign[];
  onDelete: (campaign: { id: string; name: string }) => void;
}) {
  if (!campaigns.length) return null;

  const ordered = [...campaigns].sort((a, b) => b.end.localeCompare(a.end));

  return (
    <section className="space-y-3" aria-labelledby="campaign-archive-heading">
      <h2
        id="campaign-archive-heading"
        className="font-serif text-2xl text-[#f6e6d5]"
      >
        Полка хроник
      </h2>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((campaign) => {
          const cover = getCampaignCover(campaign.coverId);
          const plan = campaign.tasks.filter((task) => !task.waiting);
          const done = plan.filter((task) => task.done).length;
          const percent = plan.length
            ? `${Math.round((done / plan.length) * 100)}%`
            : "—";

          return (
            <li key={campaign.id}>
              <Link
                href={`/campaigns/${campaign.id}`}
                className="group block h-full overflow-hidden rounded-xl border border-[#453227] bg-[#211710] hover:border-[#92633d]"
              >
                <div className="relative h-24 overflow-hidden">
                  <Image
                    src={cover.src}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                    style={{ objectPosition: cover.position }}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#211710] to-transparent" />
                </div>

                <div className="space-y-2 p-4">
                  <h3 className="font-serif text-xl [overflow-wrap:anywhere] group-hover:text-[#f4bd8e]">
                    {campaign.name}
                  </h3>

                  <p className="text-xs text-[#cfb7a4]">
                    {dateLabel(campaign.start)} — {dateLabel(campaign.end)}
                  </p>

                  <p className="text-sm tabular-nums text-[#e8b684]">
                    {done} из {plan.length} выполнено · {percent}
                  </p>
                </div>
              </Link>
              <DeleteCampaignButton
                name={campaign.name}
                onConfirm={() =>
                  onDelete({ id: campaign.id, name: campaign.name })
                }
                className="mt-2 cursor-pointer text-sm text-red-300 hover:text-red-200"
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
