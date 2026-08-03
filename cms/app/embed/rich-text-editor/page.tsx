import { EmbedRichTextEditorClient } from "@/components/embed/embed-rich-text-editor-client";

export const metadata = {
  title: "Rich Text Editor",
  robots: { index: false, follow: false },
};

export default function EmbedRichTextEditorPage() {
  return (
    <main className="min-h-screen bg-white">
      <EmbedRichTextEditorClient />
    </main>
  );
}
