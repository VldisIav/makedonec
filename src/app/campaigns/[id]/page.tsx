import { Suspense } from "react";
import { CampaignDetail } from "@/views/campaign-detail";

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Загружаем поход…</p>}>
      <CampaignPage params={params} />
    </Suspense>
  );
}

async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignDetail key={id} id={id} />;
}
