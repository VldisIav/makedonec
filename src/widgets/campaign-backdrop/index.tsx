import Image from "next/image";
import { getCampaignCover } from "@/entities/campaign/covers";

export function CampaignBackdrop({ coverId }: { coverId: unknown }) {
  const cover = getCampaignCover(coverId);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-10 -z-10 h-[32rem] overflow-hidden rounded-2xl print:hidden"
    >
      <Image
        src={cover.src}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 1024px"
        className="object-cover opacity-25"
        style={{ objectPosition: cover.position }}
      />
      <div className="absolute inset-0 bg-linear-to-b from-[#181411]/20 via-[#181411]/65 to-[#181411]" />
    </div>
  );
}
