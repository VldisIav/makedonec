import Image from "next/image";
import type { ReactNode } from "react";

export function CampaignCover({
  children,
  src = "/brand/македонский1.jpg",
  position = "center 32%",
}: {
  children: ReactNode;
  src?: string;
  position?: string;
}) {
  return (
    <header className="relative isolate min-h-44 overflow-hidden rounded-2xl border border-[#50392a] bg-[#211710] p-5 sm:p-7">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 w-full opacity-55 sm:w-[70%] sm:opacity-85"
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 65vw"
          className="object-cover"
          style={{ objectPosition: position }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-[#211710] via-[#211710]/65 to-[#211710]/10" />
      </div>

      <div className="grid gap-5">{children}</div>
    </header>
  );
}
