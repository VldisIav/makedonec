import type { Task, Zone } from "@/entities/campaign";

export const trophies = [
  {
    id: "first-purple",
    title: "Первый фиолетовый",
    description: "Выполни первую фиолетовую задачу в плане похода.",
  },
  {
    id: "clean-sheet",
    title: "Чистый лист",
    description: "Выполни весь план одного непустого дня похода.",
  },
  {
    id: "four-colors",
    title: "Четыре цвета",
    description: "Закрой по задаче каждого цвета в плане одного дня.",
  },
  {
    id: "campaign-finished",
    title: "Поход завершён",
    description: "Доведи первый поход до даты завершения. 100% не требуется.",
  },
] as const;

export type TrophyId = (typeof trophies)[number]["id"];

type TrophyCampaign = {
  start: string;
  end: string;
  tasks: (Task & { waiting?: boolean })[];
};

const allZones: Zone[] = ["purple", "red", "gray", "green"];

export function getUnlockedTrophies(
  campaigns: TrophyCampaign[],
  currentDay: string,
): Set<TrophyId> {
  const unlocked = new Set<TrophyId>();
  if (!currentDay) return unlocked;

  for (const campaign of campaigns) {
    if (campaign.end < currentDay) {
      unlocked.add("campaign-finished");
    }

    const byDay = new Map<string, Task[]>();

    for (const task of campaign.tasks) {
      if (task.waiting) continue;

      if (task.zone === "purple" && task.done) {
        unlocked.add("first-purple");
      }

      if (
        !task.day ||
        task.day < campaign.start ||
        task.day > campaign.end ||
        task.day > currentDay
      ) {
        continue;
      }

      const list = byDay.get(task.day);
      if (list) list.push(task);
      else byDay.set(task.day, [task]);
    }

    for (const tasks of byDay.values()) {
      if (tasks.every((task) => task.done)) {
        unlocked.add("clean-sheet");
      }

      const completedZones = new Set(
        tasks.filter((task) => task.done).map((task) => task.zone),
      );

      if (allZones.every((zone) => completedZones.has(zone))) {
        unlocked.add("four-colors");
      }
    }
  }

  return unlocked;
}
