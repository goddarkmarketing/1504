export type PlanContentBlock = {
  id: string;
  /** Section anchor, e.g. highlights | stats | planInfo | suitable | faq | cta | overview */
  part: string;
  position: "before" | "after";
  html: string;
  sortOrder: number;
};

export function parsePlanContentBlocks(value: unknown): PlanContentBlock[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw, index) => {
      if (!raw || typeof raw !== "object") return null;
      const item = raw as Record<string, unknown>;
      const id = String(item.id || "").trim();
      const part = String(item.part || "").trim();
      const position = item.position === "before" ? "before" : "after";
      const html = String(item.html || "");
      if (!id || !part) return null;
      return {
        id,
        part,
        position,
        html,
        sortOrder:
          typeof item.sortOrder === "number" && Number.isFinite(item.sortOrder)
            ? item.sortOrder
            : index,
      } satisfies PlanContentBlock;
    })
    .filter((x): x is PlanContentBlock => Boolean(x))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
}

export function newPlanContentBlockId() {
  return `pcb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Insert a new block before/after an existing block (same part + position cluster). */
export function insertPlanContentBlockRelative(
  existing: PlanContentBlock[],
  relativeBlockId: string,
  insertRelative: "before" | "after",
  html: string
): PlanContentBlock[] {
  const relative = existing.find((b) => b.id === relativeBlockId);
  if (!relative) {
    return [
      ...existing,
      {
        id: newPlanContentBlockId(),
        part: "overview",
        position: "after",
        html,
        sortOrder: existing.length,
      },
    ];
  }

  const siblings = existing
    .filter((b) => b.part === relative.part && b.position === relative.position)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  const others = existing.filter(
    (b) => !(b.part === relative.part && b.position === relative.position)
  );
  const idx = siblings.findIndex((b) => b.id === relativeBlockId);
  const insertAt = insertRelative === "before" ? idx : idx + 1;
  const created: PlanContentBlock = {
    id: newPlanContentBlockId(),
    part: relative.part,
    position: relative.position,
    html,
    sortOrder: 0,
  };
  const nextSiblings = [...siblings];
  nextSiblings.splice(Math.max(0, insertAt), 0, created);
  return [
    ...others,
    ...nextSiblings.map((b, i) => ({ ...b, sortOrder: i })),
  ];
}
