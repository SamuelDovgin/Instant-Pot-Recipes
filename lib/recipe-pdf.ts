import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import { cookingSettingsTitle, type Version } from "./recipes";

export async function recipePdf(version: Version, date: string, settings: string[]) {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  pdfMake.addVirtualFileSystem(fonts);

  const { entry, number } = version;
  const heading = (text: string): Content => ({ text, style: "section", headlineLevel: 1 });
  const document: TDocumentDefinitions = {
    info: { title: `${entry.title} · Version ${number}`, author: "Pot Notes" },
    pageSize: "LETTER",
    pageMargins: [42, 38, 42, 46],
    defaultStyle: { fontSize: 11, lineHeight: 1.12 },
    styles: {
      title: { fontSize: 23, bold: true, margin: [0, 4, 0, 6] },
      meta: { fontSize: 10, color: "#514941", margin: [0, 0, 0, 7] },
      section: { fontSize: 13, bold: true, margin: [0, 13, 0, 4] },
      listItem: { margin: [0, 0, 0, 3] },
    },
    content: [
      { text: [`Version ${number}`, date, entry.category].filter(Boolean).join(" · "), style: "meta" },
      { text: entry.title, style: "title" },
      { text: entry.description, margin: [0, 0, 0, 6] },
      ...(entry.yield ? [{ text: entry.yield, style: "meta" }] : []),
      heading(cookingSettingsTitle(entry)),
      ...settings.map((text) => ({ text, style: "listItem" })),
      ...(entry.equipment ? [{ text: `Equipment  ${entry.equipment}` }] : []),
      heading("Ingredients"),
      { ul: entry.ingredients.map((text) => ({ text, style: "listItem" })) },
      ...(entry.optionalIngredients ? [
        heading("Optional ingredients"),
        { ul: entry.optionalIngredients.map((text) => ({ text, style: "listItem" })) },
      ] : []),
      heading("Directions"),
      { ol: entry.steps.map((text) => ({ text, style: "listItem" })) },
      ...(entry.notes || entry.change ? [
        heading("Cooking notes"),
        ...[entry.notes, entry.change].filter(Boolean).map((text) => ({ text, style: "listItem" })),
      ] : []),
      ...(entry.source ? [{ text: "Recipe source", link: entry.source, style: "meta" }] : []),
    ],
    pageBreakBefore: (node, container) => node.headlineLevel === 1 && container.getFollowingNodesOnPage().length === 0,
    footer: (page, total) => ({
      text: `Pot Notes  ·  ${page} / ${total}`,
      alignment: "right",
      margin: [42, 10, 42, 0],
      color: "#514941",
      fontSize: 9,
    }),
  };

  const blob = await pdfMake.createPdf(document).getBlob();
  const name = entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recipe";
  return new File([blob], `${name}-v${number}.pdf`, { type: "application/pdf" });
}
