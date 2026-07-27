"use client";

import { useEffect, useRef } from "react";
import { EntityPreviewEditor } from "@/components/pages/entity-preview-editor";
import { FooterMenuForm } from "@/components/menus/footer-menu-form";
import { FooterContactForm } from "@/components/menus/footer-contact-form";
import {
  type FooterColumnTree,
  footerPartId,
} from "@/lib/footer-menu";
import type { FooterAgentContact } from "@/lib/footer-contact";

const CONTACT_PART = "footer-contact";

type Props = {
  columns: FooterColumnTree[];
  agent: FooterAgentContact;
  previewUrl: string;
  openSiteUrl: string;
};

export function FooterMenuPreviewClient({
  columns,
  agent,
  previewUrl,
  openSiteUrl,
}: Props) {
  const parts = [
    ...columns.map((col) => ({
      id: footerPartId(col.key),
      label: col.label,
    })),
    { id: CONTACT_PART, label: "ติดต่อตัวแทน" },
  ];

  return (
    <EntityPreviewEditor
      title="เมนู Footer"
      subtitle="แสดงเฉพาะ Footer — คลิกคอลัมน์เพื่อแก้ไข"
      backHref="/menus/header"
      backLabel="เมนู Header"
      previewUrl={previewUrl}
      openSiteUrl={openSiteUrl}
      drawerClassName="w-[22rem]"
      previewPadClassName="pr-[22rem]"
      parts={parts}
    >
      {({ refreshPreview, activePart, iframeRef, iframeReady }) => (
        <FooterMenuAutoOpen
          columns={columns}
          agent={agent}
          activePart={activePart}
          iframeRef={iframeRef}
          iframeReady={iframeReady}
          onSaved={refreshPreview}
          firstPart={parts[0]?.id || null}
        />
      )}
    </EntityPreviewEditor>
  );
}

function FooterMenuAutoOpen({
  columns,
  agent,
  activePart,
  iframeRef,
  iframeReady,
  onSaved,
  firstPart,
}: {
  columns: FooterColumnTree[];
  agent: FooterAgentContact;
  activePart: string | null;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  iframeReady: number;
  onSaved: () => void;
  firstPart: string | null;
}) {
  const openedRef = useRef(false);
  const focusPart = activePart || firstPart;

  useEffect(() => {
    if (!iframeReady) return;
    const win = iframeRef.current?.contentWindow;
    const doc = iframeRef.current?.contentDocument;
    if (!win || !doc) return;

    function focusFooterOnly() {
      // menu-sync ซ่อนส่วนอื่นเมื่อมี cms_focus=footer — เลื่อนกลับขึ้นบน
      win!.scrollTo(0, 0);
      doc!.documentElement.setAttribute("data-cms-footer-only", "1");
    }

    focusFooterOnly();
    const t1 = window.setTimeout(focusFooterOnly, 400);
    const t2 = window.setTimeout(focusFooterOnly, 1200);

    if (!openedRef.current && firstPart) {
      openedRef.current = true;
      const col = columns.find((c) => `footer-col-${c.key}` === firstPart);
      window.postMessage(
        {
          type: "CMS_EDIT_ENTITY_PART",
          part: firstPart,
          label: col ? `แก้ไข: ${col.label}` : "แก้ไข Footer",
        },
        "*"
      );
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [iframeReady, iframeRef, firstPart, columns]);

  if (focusPart === CONTACT_PART) {
    return (
      <FooterContactForm
        initial={agent}
        iframeRef={iframeRef}
        iframeReady={iframeReady}
        onSaved={onSaved}
      />
    );
  }

  return (
    <FooterMenuForm
      initialColumns={columns}
      focusPart={focusPart}
      iframeRef={iframeRef}
      iframeReady={iframeReady}
      onSaved={onSaved}
    />
  );
}
