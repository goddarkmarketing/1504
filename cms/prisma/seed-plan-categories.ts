/**
 * Seed PLAN categories from the static catalog (idempotent).
 * Run: npx tsx prisma/seed-plan-categories.ts
 */
import { PrismaClient, PlanGroup } from "@prisma/client";
import { planCategoryOptions } from "../lib/plan-constants";

const prisma = new PrismaClient();

async function main() {
  for (const cat of planCategoryOptions) {
    await prisma.category.upsert({
      where: { slug: cat.value },
      create: {
        name: cat.label,
        slug: cat.value,
        type: "PLAN",
        group: cat.group as PlanGroup,
      },
      update: {
        name: cat.label,
        type: "PLAN",
        group: cat.group as PlanGroup,
      },
    });
  }
  const count = await prisma.category.count({ where: { type: "PLAN" } });
  console.log(`PLAN categories ready: ${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
