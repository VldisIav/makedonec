export type Quest = {
  id: string;
  title: string;
  createdAt: string;
  completedAt: string | null;
};
export const XP = 10;
export function monday(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}
