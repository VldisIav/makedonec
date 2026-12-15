type JournalQuest = { completedAt?: unknown };
type Expedition = { tasks: readonly { done: boolean }[] };

export function countCompletedTasks(
  quests: readonly JournalQuest[],
  campaigns: readonly Expedition[],
): number {
  return (
    quests.filter((quest) => Boolean(quest.completedAt)).length +
    campaigns.reduce(
      (total, campaign) =>
        total + campaign.tasks.filter((task) => task.done).length,
      0,
    )
  );
}
