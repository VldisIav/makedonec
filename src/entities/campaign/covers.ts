export const campaignCovers = {
  dawn: {
    label: "01 · Александр",
    src: "/brand/македонский1.jpg",
    position: "center 25%",
  },
  camp: {
    label: "02 · Македонский",
    src: "/brand/македонский2.jpg",
    position: "center 20%",
  },
  pass: {
    label: "03 · Македонский",
    src: "/brand/македонский3.jpg",
    position: "center 14%",
  },
  art04: {
    label: "04 · Македонский",
    src: "/brand/македонский4.jpg",
    position: "center center",
  },
  art05: {
    label: "05 · Македонский",
    src: "/brand/македонский5.jpg",
    position: "center 40%",
  },
  art06: {
    label: "06 · Македонский",
    src: "/brand/македонский6.jpg",
    position: "center center",
  },
  art07: {
    label: "07 · Македонский",
    src: "/brand/македонский7.jpg",
    position: "center center",
  },
  art08: {
    label: "08 · Македонский",
    src: "/brand/македонский8.jpg",
    position: "center center",
  },
  art09: {
    label: "09 · Македонский",
    src: "/brand/македонский9.jpg",
    position: "center center",
  },
  art10: {
    label: "10 · Македонский",
    src: "/brand/македонский10.jpg",
    position: "center center",
  },
  art11: {
    label: "11 · Македонский",
    src: "/brand/македонский11.jpg",
    position: "center center",
  },
  art12: {
    label: "12 · Македонский",
    src: "/brand/македонский12.jpg",
    position: "center center",
  },
} as const;

export type CampaignCoverId = keyof typeof campaignCovers;

export function isCampaignCoverId(value: unknown): value is CampaignCoverId {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(campaignCovers, value)
  );
}

export function getCampaignCover(value: unknown) {
  return campaignCovers[isCampaignCoverId(value) ? value : "dawn"];
}
