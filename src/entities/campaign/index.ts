import { CampaignCoverId } from "./covers";

export const zones = {
  red: ["Обязательное", "#e2968b"],
  purple: ["Буст на будущее", "#bea2dc"],
  gray: ["Рутина", "#b9b2aa"],
  green: ["Для души", "#a6c49a"],
} as const;
export type Zone = keyof typeof zones;
export type Task = {
  operationId?: string;
  id: string;
  title: string;
  day: string;
  plannedThrough?: string;
  zone: Zone;
  focus: boolean;
  done: boolean;
  includeInReport?: boolean;
  completedOn?: string; // Фактический день завершения
  workedOn?: string[]; // Дни, когда отмечал работу над задачей
};
export function isTaskPlannedForDay(task: Task, date: string) {
  if (!task.day || !date) return false;

  const end = task.plannedThrough || task.day;
  return task.day <= date && date <= end;
}

export type Campaign = {
  id: string;
  name: string;
  start: string;
  end: string;
  approved: boolean;
  coverId?: CampaignCoverId;
  operations?: { id: string; name: string }[];
  tasks: Task[];
};
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function getDefaultCompletionDay(task: Task) {
  return task.plannedThrough || task.day || today();
}

export function days(start: string, end: string) {
  const result: string[] = [];
  for (let t = Date.parse(start); t <= Date.parse(end); t += 86400000)
    result.push(new Date(t).toISOString().slice(0, 10));
  return result;
}
