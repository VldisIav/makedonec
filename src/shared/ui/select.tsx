'use client';
import * as R from '@radix-ui/react-select';
import { Icon } from './icon';
type Option = { value: string; label: string; color?: string };
export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Option[] }) {
  return <R.Root value={value} onValueChange={onChange}>
    <R.Trigger aria-label={label} className="group flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#503a2b] bg-[#201711] px-3 text-left text-sm text-[#f2e7dc] outline-none hover:border-[#a8754f] focus-visible:ring-2 focus-visible:ring-[#d6a06f]">
      <R.Value />
      <R.Icon asChild><Icon.ChevronDown size={18} className="shrink-0 text-[#d6a06f] motion-safe:transition-transform group-data-[state=open]:rotate-180" /></R.Icon>
    </R.Trigger>
    <R.Portal><R.Content position="popper" sideOffset={7} collisionPadding={12} className="z-50 max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-[#674835] bg-[#261b14] text-[#f2e7dc] shadow-2xl">
      <R.ScrollUpButton className="grid place-items-center text-[#d6a06f]"><Icon.ChevronDown size={16} className="rotate-180" /></R.ScrollUpButton>
      <R.Viewport className="p-1.5">{options.map(o => <R.Item key={o.value} value={o.value} className="relative cursor-pointer select-none rounded-lg py-2.5 pl-3 pr-8 text-sm outline-none data-[highlighted]:bg-[#473025] data-[state=checked]:text-[#f4bd8e]"><R.ItemText><span className="[overflow-wrap:anywhere]">{o.color && <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full" style={{ background: o.color }} />}{o.label}</span></R.ItemText><R.ItemIndicator className="absolute right-3">✓</R.ItemIndicator></R.Item>)}</R.Viewport>
      <R.ScrollDownButton className="grid place-items-center text-[#d6a06f]"><Icon.ChevronDown size={16} /></R.ScrollDownButton>
    </R.Content></R.Portal>
  </R.Root>;
}
