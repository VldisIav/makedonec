import type { Task } from "./index";
export function isPlanned(task: Task): boolean {
  return !("waiting" in task && task.waiting);
}
