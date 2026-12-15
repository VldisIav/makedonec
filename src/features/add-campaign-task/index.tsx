"use client";
import { useState } from "react";
import { zones, type Zone } from "@/entities/campaign";
import { button, input } from "@/shared/ui";
import { Select } from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";
export const order: Zone[] = ["purple", "red", "gray", "green"];
export const labels: Record<Zone, string> = {
  purple: "Фиолетовая",
  red: "Красная",
  gray: "Серая",
  green: "Зелёная",
};
const formatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
export const dateLabel = (day: string) =>
  formatter.format(new Date(`${day}T00:00:00Z`));
export const typeOptions = order.map((z) => ({
  value: z,
  label: labels[z],
  color: zones[z][1],
}));
export const dayOptions = (dates: string[], now: string) => [
  { value: "undated", label: "Без дня" },
  ...dates.map((d) => ({
    value: d,
    label: d === now ? `Сегодня (${dateLabel(d)})` : dateLabel(d),
  })),
];
type Props = {
  dates: string[];
  now: string;
  defaultTitle?: string;
  submitLabel?: string;
  add: (title: string, zone: Zone, day: string, focus: boolean) => void | false;
};
export function AddCampaignTask({
  dates,
  now,
  add,
  defaultTitle = "",
  submitLabel = "Добавить",
}: Props) {
  const [zone, setZone] = useState<Zone>("red");
  const [day, setDay] = useState(dates.includes(now) ? now : "undated");
  const [focus, setFocus] = useState(false);
  return (
    <form
      className="grid gap-3 rounded-2xl border border-[#453227] bg-[#201711] p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const field = e.currentTarget.elements.namedItem("title");
        if (!(field instanceof HTMLInputElement) || !field.value.trim()) return;
        if (
          add(field.value.trim(), zone, day === "undated" ? "" : day, focus) ===
          false
        )
          return;
        field.value = "";
        setFocus(false);
        field.focus();
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          name="title"
          defaultValue={defaultTitle}
          required
          maxLength={150}
          aria-label="Название задачи"
          placeholder="Название задачи…"
          className={`${input} min-h-11 flex-1`}
        />
        <button type="submit" className={`${button} cursor-pointer`}>
          {submitLabel}
        </button>
      </div>
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div>
          <p className="mb-1 text-xs text-[#cfb7a4]">Тип</p>
          <Select
            label="Тип задачи"
            value={zone}
            onChange={(v) => setZone(v as Zone)}
            options={typeOptions}
          />
        </div>
        <div>
          <p className="mb-1 text-xs text-[#cfb7a4]">День</p>
          <Select
            label="День задачи"
            value={day}
            onChange={setDay}
            options={dayOptions(dates, now)}
          />
        </div>
        <Switch
          label="Приоритет дня"
          checked={focus}
          onCheckedChange={setFocus}
        />
      </div>
    </form>
  );
}
