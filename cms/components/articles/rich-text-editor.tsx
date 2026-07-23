"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Check,
  Undo2,
  Redo2,
} from "lucide-react";
import type { Media } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (html: string) => void;
  className?: string;
  minHeightClassName?: string;
};

function ToolbarButton({
  active,
  onClick,
  title,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy",
        active && "bg-navy/10 text-navy"
      )}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  value,
  onChange,
  className,
  minHeightClassName = "min-h-[220px]",
}: Props) {
  const [imageOpen, setImageOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<Media[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-lg max-w-full h-auto my-3",
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-navy underline underline-offset-2",
        },
      }),
      Placeholder.configure({
        placeholder:
          "เขียนเนื้อหา… ใช้หัวข้อย่อย (H2) แบ่งส่วน และแทรกรูปจากคลังสื่อเพื่อ SEO ที่ดีขึ้น",
      }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          "max-w-none px-3 py-2 text-sm leading-relaxed text-slate-800 focus:outline-none",
          "[&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-900",
          "[&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-slate-900",
          "[&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5",
          "[&_a]:text-navy [&_a]:underline [&_a]:underline-offset-2",
          "[&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg",
          "[&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-slate-400 [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
          minHeightClassName
        ),
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || "";
    if (next !== current) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [value, editor]);

  async function openImagePicker() {
    setImageOpen(true);
    setMediaLoading(true);
    setSelectedMedia(null);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      if (res.ok) setMediaItems(data);
    } finally {
      setMediaLoading(false);
    }
  }

  function insertImage() {
    if (!editor || !selectedMedia) return;
    const media = mediaItems.find((m) => m.id === selectedMedia);
    if (!media) return;
    editor
      .chain()
      .focus()
      .setImage({
        src: media.url,
        alt: media.alt || media.originalName || "ภาพประกอบ",
      })
      .run();
    setImageOpen(false);
  }

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("ใส่ลิงก์ (URL)", prev || "https://");
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }

  if (!editor) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-md border border-slate-200 bg-white",
          minHeightClassName,
          className
        )}
      >
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-1.5 py-1">
        <ToolbarButton
          title="ตัวหนา"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="ตัวเอียง"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-3.5 w-3.5" />
        </ToolbarButton>
        <span className="mx-0.5 h-4 w-px bg-slate-200" />
        <ToolbarButton
          title="หัวข้อ H2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="หัวข้อ H3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <span className="mx-0.5 h-4 w-px bg-slate-200" />
        <ToolbarButton
          title="รายการ"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="รายการลำดับ"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolbarButton>
        <span className="mx-0.5 h-4 w-px bg-slate-200" />
        <ToolbarButton title="ลิงก์" active={editor.isActive("link")} onClick={setLink}>
          <Link2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton title="แทรกรูปจากคลังสื่อ" onClick={openImagePicker}>
          <ImageIcon className="h-3.5 w-3.5" />
        </ToolbarButton>
        <span className="mx-0.5 h-4 w-px bg-slate-200" />
        <ToolbarButton
          title="เลิกทำ"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          title="ทำซ้ำ"
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="h-3.5 w-3.5" />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />

      <Dialog open={imageOpen} onOpenChange={setImageOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>แทรกรูปในเนื้อหา</DialogTitle>
          </DialogHeader>
          {mediaLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-navy" />
            </div>
          ) : mediaItems.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              ยังไม่มีไฟล์ — ไปอัปโหลดที่เมนูคลังสื่อก่อน
            </p>
          ) : (
            <div className="grid max-h-[55vh] grid-cols-6 gap-2 overflow-y-auto p-0.5">
              {mediaItems.map((item) => {
                const active = selectedMedia === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedMedia(item.id)}
                    className={cn(
                      "relative block w-full overflow-hidden rounded-lg border bg-slate-100 p-0",
                      "before:block before:w-full before:pt-[100%] before:content-['']",
                      active ? "border-navy ring-2 ring-navy/30" : "border-slate-200"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.alt || item.originalName}
                      className="absolute inset-0 m-0 !h-full !w-full !max-w-none object-cover"
                    />
                    {active && (
                      <span className="absolute right-1.5 top-1.5 z-10 rounded-full bg-navy p-1 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setImageOpen(false)}>
              ยกเลิก
            </Button>
            <Button type="button" disabled={!selectedMedia} onClick={insertImage}>
              แทรกรูปนี้
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
