"use client";
import { useState, useSyncExternalStore } from "react";
import { today } from "@/entities/campaign";
import { edit, useCampaigns } from "@/features/manage-expeditions";
import { AddCampaignTask } from "@/features/add-campaign-task";
import { days } from "@/entities/campaign";
import { Select } from "@/shared/ui/select";
import { button, input, panel } from "@/shared/ui";
type Note = { id: string; title: string };
const key = "makedonec:inbox:v1";
const empty: Note[] = [];
let cachedRaw: string | null = null;
let cached = empty;
function read() {
  const raw = window.localStorage.getItem(key);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const result = JSON.parse(raw ?? "[]");
      cached = Array.isArray(result) ? result : empty;
    } catch {
      cached = empty;
    }
  }
  return cached;
}
function subscribe(fn: () => void) {
  window.addEventListener(key, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(key, fn);
    window.removeEventListener("storage", fn);
  };
}
function update(fn: (notes: Note[]) => Note[]) {
  window.localStorage.setItem(key, JSON.stringify(fn(read())));
  window.dispatchEvent(new Event(key));
}
const action =
  "cursor-pointer rounded-lg border border-[#674835] px-3 py-2 text-sm text-[#f0c7a5] hover:bg-[#35241a]";
export function Inbox() {
  const notes = useSyncExternalStore(subscribe, read, () => empty);
  const campaigns = useCampaigns();
  const [moving, setMoving] = useState<{ id: string; day: string } | null>(
    null,
  );
  const [campaignId, setCampaignId] = useState("");
  const [message, setMessage] = useState("");
  const eligible = moving ? campaigns.filter((c) => c.end >= moving.day) : [];
  const campaign =
    eligible.find((c) => c.id === campaignId) ??
    eligible.find((c) => moving && c.start <= moving.day) ??
    eligible[0];
  return (
    <section aria-labelledby="inbox-heading" className={panel}>
      <header className="mb-4">
        <h2 id="inbox-heading" className="font-serif text-2xl text-[#f6e6d5]">
          Входящие
        </h2>
        <p className="mt-1 text-sm text-[#cfb7a4]">
          Запиши мысль сейчас. Поход, тип и день выберешь, когда будешь
          переносить в план.
        </p>
      </header>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          const field = e.currentTarget.elements.namedItem("note");
          if (!(field instanceof HTMLInputElement) || !field.value.trim())
            return;
          const title = field.value.trim();
          update((notes) => [...notes, { id: crypto.randomUUID(), title }]);
          field.value = "";
          field.focus();
          setMessage("Записано во входящие.");
        }}
      >
        <input
          name="note"
          required
          maxLength={150}
          aria-label="Что запомнить"
          placeholder="Что не хочется забыть?"
          className={`${input} min-h-11 flex-1`}
        />
        <button type="submit" className={`${button} cursor-pointer`}>
          Записать
        </button>
      </form>
      {notes.length > 0 && (
        <ul className="mt-4 divide-y divide-[#453227]">
          {notes.map((note) => (
            <li key={note.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {note.title}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={action}
                    aria-expanded={moving?.id === note.id}
                    onClick={() => {
                      setCampaignId("");
                      setMoving(
                        moving?.id === note.id
                          ? null
                          : { id: note.id, day: today() },
                      );
                    }}
                  >
                    {moving?.id === note.id ? "Отмена" : "В план"}
                  </button>
                  <button
                    type="button"
                    className={action}
                    onClick={() => {
                      if (
                        !window.confirm(`Удалить «${note.title}» из входящих?`)
                      )
                        return;
                      update((notes) => notes.filter((x) => x.id !== note.id));
                      if (moving?.id === note.id) setMoving(null);
                      setMessage("Запись удалена.");
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
              {moving?.id === note.id &&
                (campaign ? (
                  <div className="mt-3 grid gap-3">
                    <div className="max-w-sm">
                      <Select
                        label="Поход для переноса"
                        value={campaign.id}
                        onChange={setCampaignId}
                        options={eligible.map((c) => ({
                          value: c.id,
                          label: c.name,
                        }))}
                      />
                    </div>
                    <AddCampaignTask
                      key={`${note.id}:${campaign.id}`}
                      dates={days(campaign.start, campaign.end)}
                      now={moving.day}
                      defaultTitle={note.title}
                      submitLabel="Перенести в поход"
                      add={(title, zone, day, focus) => {
                        if (campaign.end < today()) {
                          setMessage("Этот поход уже завершён. Выбери другой.");
                          return false;
                        }
                        edit(campaign.id, (c) => ({
                          ...c,
                          tasks: [
                            ...c.tasks,
                            {
                              id: crypto.randomUUID(),
                              title,
                              zone,
                              day,
                              focus,
                              done: false,
                            },
                          ],
                        }));
                        update((notes) =>
                          notes.filter((x) => x.id !== note.id),
                        );
                        setMoving(null);
                        setMessage(`Перенесено в «${campaign.name}».`);
                      }}
                    />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[#cfb7a4]">
                    Сначала создай текущий или будущий поход. Запись пока
                    останется здесь.
                  </p>
                ))}
            </li>
          ))}
        </ul>
      )}
      {message && (
        <p role="status" className="mt-3 text-sm text-[#dfb694]">
          {message}
        </p>
      )}
    </section>
  );
}
