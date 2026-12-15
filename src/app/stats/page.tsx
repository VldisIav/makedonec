import { Suspense } from "react";
import { Stats } from "@/views/stats";

export default function Page() {
  return (
    <Suspense fallback={<p>Загружаем статистику…</p>}>
      <Stats />
    </Suspense>
  );
}
