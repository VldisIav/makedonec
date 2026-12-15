const ranks = [
  "Фалангит",
  "Декастатер",
  "Димойрит",
  "Декадарх",
  "Лохаг",
  "Таксиарх",
  "Гипаспист",
  "Пентакосиарх",
  "Хилиарх",
  "Архигипаспист",
  "Гетайр",
  "Иларх",
  "Гиппарх",
  "Соматофилак",
  "Стратег",
  "Царь",
] as const;
export function rankProgress(xp: number) {
  let level = 1,
    spent = 0,
    cost = 100;
  while (xp - spent >= cost) {
    spent += cost;
    level++;
    cost = Math.ceil(cost * 1.3);
  }
  const current = xp - spent;
  return {
    level,
    rank: ranks[Math.min(level - 1, ranks.length - 1)],
    current,
    cost,
    percent: (current / cost) * 100,
  };
}
