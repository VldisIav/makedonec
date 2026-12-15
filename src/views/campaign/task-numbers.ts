import type { Task } from "@/entities/campaign";
import { order, sortZoneTasks } from "./task-groups";

export function getTaskNumbers(
  tasks: Task[],
  dates: string[],
  today: string,
): ReadonlyMap<string, number> {
  const days = [
    ...(dates.includes(today) ? [today] : []),
    ...dates.filter((day) => day < today).reverse(),
    "",
    ...dates.filter((day) => day > today),
  ];

  const numbers = new Map<string, number>();

  for (const day of days) {
    const dayTasks = tasks.filter((task) => task.day === day);

    for (const zone of order) {
      for (const task of sortZoneTasks(dayTasks, zone)) {
        numbers.set(task.id, numbers.size + 1);
      }
    }
  }

  return numbers;
}
