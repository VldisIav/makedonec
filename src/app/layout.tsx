import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CampaignShell } from "@/widgets/campaign-shell";
import "./globals.css";
export const metadata: Metadata = {
  title: "Makedonec",
  description: "Журнал кампании",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <CampaignShell>{children}</CampaignShell>
      </body>
    </html>
  );
}
