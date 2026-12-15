import { CampaignDetail } from "@/views/campaign-detail";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CampaignDetail key={id} id={id} />;
}
