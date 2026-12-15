import type { Task } from "./index";

export function getReportSelection<T extends Task>(tasks: readonly T[]) {
  const hasSelection = tasks.some((task) => task.includeInReport !== undefined);

  return {
    hasSelection,
    reportTasks: hasSelection
      ? tasks.filter((task) => task.includeInReport === true)
      : tasks,
  };
}
