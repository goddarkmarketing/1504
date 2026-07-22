export type StatItem = { id: string; num: string; label: string };
export type HighlightItem = { id: string; icon: string; title: string; body: string };
export type PlanInfoItem = { id: string; label: string; value: string };
export type SuitableItem = { id: string; text: string };
export type FaqItem = { id: string; q: string; a: string };

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) return [value];
  return [];
}

export function parseStats(value: unknown): StatItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      num: String(row.num ?? row.value ?? ""),
      label: String(row.label ?? ""),
    };
  });
}

export function parseHighlights(value: unknown): HighlightItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      icon: String(row.icon ?? "shield-check"),
      title: String(row.title ?? ""),
      body: String(row.body ?? row.description ?? ""),
    };
  });
}

export function parsePlanInfo(value: unknown): PlanInfoItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      label: String(row.label ?? row.key ?? ""),
      value: String(row.value ?? ""),
    };
  });
}

export function parseSuitable(value: unknown): SuitableItem[] {
  return asArray(value).map((item) => {
    if (typeof item === "string") return { id: uid(), text: item };
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      text: String(row.text ?? row.title ?? row.label ?? ""),
    };
  });
}

export function parseFaq(value: unknown): FaqItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      q: String(row.q ?? row.question ?? ""),
      a: String(row.a ?? row.answer ?? ""),
    };
  });
}

export function serializeStats(items: StatItem[]) {
  return items
    .filter((i) => i.num.trim() || i.label.trim())
    .map(({ num, label }) => ({ num, label }));
}

export function serializeHighlights(items: HighlightItem[]) {
  return items
    .filter((i) => i.title.trim() || i.body.trim())
    .map(({ icon, title, body }) => ({ icon, title, body }));
}

export function serializePlanInfo(items: PlanInfoItem[]) {
  return items
    .filter((i) => i.label.trim() || i.value.trim())
    .map(({ label, value }) => ({ label, value }));
}

export function serializeSuitable(items: SuitableItem[]) {
  return items.map((i) => i.text.trim()).filter(Boolean);
}

export function serializeFaq(items: FaqItem[]) {
  return items
    .filter((i) => i.q.trim() || i.a.trim())
    .map(({ q, a }) => ({ q, a }));
}

export function reorderById<T extends { id: string }>(
  items: T[],
  activeId: string,
  overId: string
): T[] {
  const from = items.findIndex((i) => i.id === activeId);
  const to = items.findIndex((i) => i.id === overId);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
