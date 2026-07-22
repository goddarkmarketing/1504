import { Badge } from "@/components/ui/badge";
import type { PublishStatus } from "@prisma/client";

export function StatusBadge({ status }: { status: PublishStatus }) {
  if (status === "PUBLISHED") return <Badge variant="success">เผยแพร่</Badge>;
  if (status === "HIDDEN") return <Badge variant="warning">ซ่อน</Badge>;
  return <Badge variant="muted">ฉบับร่าง</Badge>;
}
