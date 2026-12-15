import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import type { Task } from "@/entities/campaign";
import { dateLabel } from "@/features/add-campaign-task";
import { getChronicleTasks } from "./chronicle-tasks";
type ReportTask = Task & { waiting?: boolean };

type ReportCampaign = {
  name: string;
  start: string;
  end: string;
  tasks: readonly ReportTask[];
};

const ink = "#2b211b";
const muted = "#66574c";
const bronze = "#865335";
const rule = "#d8c7b8";

const seal = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150">
  <circle cx="75" cy="75" r="68" fill="none" stroke="${bronze}" stroke-width="2"/>
  <circle cx="75" cy="75" r="61" fill="none" stroke="${bronze}" stroke-width="0.8"/>
  <path d="M24 61H126 M24 89H126" fill="none" stroke="${bronze}" stroke-width="0.8"/>
  <g fill="${bronze}" text-anchor="middle" font-family="Roboto">
    <text x="75" y="51" font-size="9" letter-spacing="1.6">ХРОНИКА</text>
    <text x="75" y="80" font-size="14" font-weight="bold">ЗАВЕРШЕНО</text>
    <text x="75" y="106" font-size="9" letter-spacing="1.4">MAKEDONEC</text>
  </g>
</svg>`;

export async function downloadCampaignReport(campaign: ReportCampaign) {
  const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);

  const plan = campaign.tasks.filter((task) => !task.waiting);
  const done = plan.filter((task) => task.done).length;
  const percent = plan.length
    ? `${Math.round((done / plan.length) * 100)}%`
    : "";

  const summary = plan.length
    ? `${done} из ${plan.length} выполнено · ${percent}`
    : "В плане не было задач";

  const rows = getChronicleTasks(campaign.tasks);

  const register: Content = rows.length
    ? {
        table: {
          headerRows: 1,
          keepWithHeaderRows: 1,
          dontBreakRows: true,
          widths: [24, "*", 103],
          body: [
            [
              { text: "№", style: "columnTitle" },
              { text: "Задача", style: "columnTitle" },
              { text: "Итог", style: "columnTitle", alignment: "right" },
            ],
            ...rows.map(({ task, number, status, statusLabel }) => [
              { text: `${number}.`, color: muted },
              { text: task.title },
              {
                text: statusLabel,
                alignment: "right" as const,
                bold: status === "done",
                color: status === "done" ? bronze : muted,
              },
            ]),
          ],
        },
        layout: {
          hLineWidth: (index) => (index === 0 ? 0 : index === 1 ? 1 : 0.5),
          hLineColor: () => rule,
          vLineWidth: () => 0,
          paddingLeft: () => 4,
          paddingRight: () => 4,
          paddingTop: () => 7,
          paddingBottom: () => 7,
        },
      }
    : { text: "В этом походе не было задач.", color: muted };

  const report: TDocumentDefinitions = {
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [46, 46, 46, 48],
    info: {
      title: `Хроника похода — ${campaign.name}`,
      author: "Makedonec",
    },
    defaultStyle: {
      font: "Roboto",
      fontSize: 11,
      color: ink,
      lineHeight: 1.18,
    },
    styles: {
      columnTitle: { fontSize: 9, bold: true, color: bronze },
    },
    content: [
      {
        text: "M A K E D O N E C",
        alignment: "center",
        fontSize: 10,
        bold: true,
        color: bronze,
      },
      {
        text: "Хроника похода",
        alignment: "center",
        fontSize: 12,
        color: muted,
        margin: [0, 9, 0, 8],
      },
      {
        text: campaign.name,
        alignment: "center",
        fontSize: 28,
        bold: true,
        lineHeight: 1.05,
      },
      {
        text: `${dateLabel(campaign.start)} — ${dateLabel(campaign.end)}`,
        alignment: "center",
        color: muted,
        margin: [0, 8, 0, 12],
      },
      {
        text: summary,
        alignment: "center",
        fontSize: 13,
        bold: true,
        color: bronze,
      },
      {
        svg: seal,
        width: 116,
        alignment: "center",
        margin: [0, 14, 0, 18],
      },
      {
        text: "Список задач",
        fontSize: 15,
        bold: true,
        margin: [0, 0, 0, 5],
      },
      register,
    ],
    footer: (page, pageCount) => ({
      margin: [46, 10, 46, 0],
      columns: [
        { text: "MAKEDONEC · ХРОНИКИ ПОХОДОВ", color: muted, fontSize: 8 },
        {
          text: `${page} / ${pageCount}`,
          alignment: "right",
          color: muted,
          fontSize: 8,
        },
      ],
    }),
  };

  const fileName =
    campaign.name
      .replace(/[<>:"/\\|?*]/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80) || "Поход";

  await new Promise<void>((resolve) => {
    pdfMake
      .createPdf(
        report,
        undefined,
        undefined,
        pdfFonts as unknown as Record<string, string>,
      )
      .download(`Хроника — ${fileName}.pdf`, resolve);
  });
}
