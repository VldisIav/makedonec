"use client";

import { useEffect, useState, type FormEvent } from "react";
import { today } from "@/entities/campaign";
import {
  getUnlockedTrophies,
  trophies,
  type TrophyId,
} from "@/entities/trophy";
import { useCampaigns } from "@/features/manage-expeditions";
import { button, input, panel } from "@/shared/ui";
import { AttackHistory } from "@/widgets/attack-timer";
import { RitualSettings } from "@/widgets/ritual-settings";
type TrophyShowcase = {
  favoriteIds: TrophyId[];
  rewards: Record<string, { title: string; claimed: boolean }>;
};

const storageKey = "makedonec:profile:v1";
const empty: TrophyShowcase = { favoriteIds: [], rewards: {} };

export function Profile() {
  const campaigns = useCampaigns();
  const [showcase, setShowcase] = useState<TrophyShowcase | null>(null);
  const [day, setDay] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const syncDay = () => setDay(today());
    const initial = window.setTimeout(() => {
      syncDay();

      try {
        const saved = JSON.parse(
          localStorage.getItem(storageKey) ?? "null",
        ) as TrophyShowcase | null;

        setShowcase(
          saved && Array.isArray(saved.favoriteIds) && saved.rewards
            ? saved
            : empty,
        );
      } catch {
        setShowcase(empty);
      }
    }, 0);

    const interval = window.setInterval(syncDay, 30_000);
    window.addEventListener("focus", syncDay);

    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      window.removeEventListener("focus", syncDay);
    };
  }, []);

  if (!showcase || !day) return <p>Открываем профиль…</p>;

  const unlocked = getUnlockedTrophies(campaigns, day);
  const favorites = showcase.favoriteIds.filter((id) => unlocked.has(id));
  const campaign =
    campaigns.find((item) => item.id === selectedId) ?? campaigns[0];
  const campaignId = campaign?.id;
  const reward = campaignId ? showcase.rewards[campaignId] : undefined;

  function save(next: TrophyShowcase, success: string) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setShowcase(next);
      setMessage(success);
    } catch {
      setMessage("Не удалось сохранить изменения в браузере.");
    }
  }

  function toggleFavorite(id: TrophyId) {
    if (!showcase || !unlocked.has(id)) return;

    const selected = favorites.includes(id);
    if (!selected && favorites.length >= 3) {
      setMessage("Сними один трофей с витрины, чтобы добавить другой.");
      return;
    }

    save(
      {
        ...showcase,
        favoriteIds: selected
          ? favorites.filter((item) => item !== id)
          : [...favorites, id],
      },
      selected ? "Трофей снят с витрины." : "Трофей добавлен на витрину.",
    );
  }

  function saveReward(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!showcase || !campaignId || reward?.claimed) return;

    const title = String(
      new FormData(event.currentTarget).get("reward") ?? "",
    ).trim();

    if (!title) {
      setMessage("Напиши, чем хочешь себя наградить.");
      return;
    }

    save(
      {
        ...showcase,
        rewards: {
          ...showcase.rewards,
          [campaignId]: { title, claimed: false },
        },
      },
      "Награда запланирована.",
    );
  }

  function setRewardClaimed(id: string, claimed: boolean) {
    if (!showcase) return;

    const item = campaigns.find((campaign) => campaign.id === id);
    const savedReward = showcase.rewards[id];

    if (!item || !savedReward || savedReward.claimed === claimed) return;
    if (claimed && item.end >= day) return;

    save(
      {
        ...showcase,
        rewards: {
          ...showcase.rewards,
          [id]: { ...savedReward, claimed },
        },
      },
      claimed
        ? "Награда отмечена как полученная."
        : "Отметка снята. Награда осталась в списке.",
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[.2em] text-[#d6a06f]">
          Личный журнал
        </p>
        <h1 className="mt-2 font-serif text-4xl text-[#f6e6d5]">Профиль</h1>
      </header>

      <AttackHistory />
      <RitualSettings />

      <section className={`${panel} space-y-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl">Витрина трофеев</h2>
          <span className="text-sm tabular-nums text-[#cfb7a4]">
            {favorites.length} из 3
          </span>
        </div>

        <ol className="grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((slot) => {
            const trophy = trophies.find((item) => item.id === favorites[slot]);

            return (
              <li
                key={slot}
                className="rounded-xl border border-[#674835] bg-[#211710] p-3"
              >
                <p className="text-xs text-[#cfb7a4]">Слот {slot + 1}</p>
                <p className="mt-1 font-serif text-lg text-[#e8b684]">
                  {trophy?.title ?? "Свободно"}
                </p>
              </li>
            );
          })}
        </ol>

        {unlocked.size ? (
          <div className="flex flex-wrap gap-2">
            {trophies
              .filter((item) => unlocked.has(item.id))
              .map((item) => {
                const selected = favorites.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleFavorite(item.id)}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-sm ${
                      selected
                        ? "border-[#d6a06f] bg-[#38251b] text-[#f4bd8e]"
                        : "border-[#674835] text-[#cfb7a4] hover:bg-[#302017]"
                    }`}
                  >
                    {selected ? "На витрине: " : "Добавить: "}
                    {item.title}
                  </button>
                );
              })}
          </div>
        ) : (
          <p className="text-sm text-[#cfb7a4]">
            Здесь можно будет закрепить до трёх открытых трофеев.
          </p>
        )}
      </section>

      {campaigns.some((item) => showcase.rewards[item.id]) && (
        <div className="space-y-3 border-t border-[#453227] pt-4">
          <h3 className="font-serif text-xl text-[#f6e6d5]">Мои награды</h3>

          <ul className="space-y-2">
            {campaigns.map((item) => {
              const savedReward = showcase.rewards[item.id];
              if (!savedReward) return null;

              const canClaim = item.end < day;

              return (
                <li
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                    savedReward.claimed
                      ? "border-[#92633d] bg-[#2c2017]"
                      : "border-[#453227] bg-[#211710]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#cfb7a4] [overflow-wrap:anywhere]">
                      {item.name}
                    </p>
                    <p className="mt-1 font-serif text-lg text-[#f6e6d5] [overflow-wrap:anywhere]">
                      {savedReward.title}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={savedReward.claimed || !canClaim}
                      onClick={() => setRewardClaimed(item.id, true)}
                      className={`rounded-xl border px-3 py-2 text-sm ${
                        savedReward.claimed
                          ? "border-[#92633d] bg-[#38251b] text-[#e8b684]"
                          : canClaim
                            ? "cursor-pointer border-[#92633d] bg-[#38251b] text-[#f4bd8e] hover:bg-[#483024]"
                            : "cursor-not-allowed border-[#453227] text-[#baa18d]"
                      }`}
                    >
                      {savedReward.claimed
                        ? "✓ Награда получена"
                        : canClaim
                          ? "Отметить полученной"
                          : "После завершения похода"}
                    </button>

                    {savedReward.claimed && (
                      <button
                        type="button"
                        aria-label={`Отменить отметку о получении: ${savedReward.title}`}
                        onClick={() => setRewardClaimed(item.id, false)}
                        className="cursor-pointer rounded-lg px-2 py-2 text-xs text-[#cfb7a4] hover:bg-[#38251b] hover:text-[#f6e6d5]"
                      >
                        Отменить
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <section className={`${panel} space-y-4`}>
        <h2 className="font-serif text-2xl">Награда за поход</h2>

        {campaign ? (
          <>
            <label className="grid gap-1 text-sm">
              Поход
              <select
                value={campaign.id}
                className={input}
                onChange={(event) => {
                  setSelectedId(event.target.value);
                  setMessage("");
                }}
              >
                {campaigns.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <form
              key={campaign.id}
              onSubmit={saveReward}
              className="grid gap-3"
            >
              <label className="grid gap-1 text-sm">
                Чем себя наградишь?
                <input
                  name="reward"
                  className={input}
                  defaultValue={reward?.title ?? ""}
                  placeholder="Например, ужин в любимом ресторане"
                  maxLength={120}
                  readOnly={reward?.claimed}
                  required
                />
              </label>

              {!reward?.claimed && (
                <button
                  type="submit"
                  className={`${button} justify-self-start`}
                >
                  {reward ? "Сохранить изменения" : "Запланировать награду"}
                </button>
              )}
            </form>
          </>
        ) : (
          <p className="text-sm text-[#cfb7a4]">
            Создай первый поход, чтобы назначить себе награду.
          </p>
        )}
      </section>

      <p role="status" className="text-sm text-[#e8b684]">
        {message}
      </p>
    </div>
  );
}
