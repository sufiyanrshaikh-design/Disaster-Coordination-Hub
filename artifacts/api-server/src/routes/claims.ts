import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, areasTable, areaClaimsTable, ngos2Table } from "@workspace/db";
import { ClaimAreaBody, UnclaimAreaBody } from "@workspace/api-zod";
import { computeStatus } from "./areas";

const router: IRouter = Router();

router.post("/claim-area", async (req, res): Promise<void> => {
  const parsed = ClaimAreaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { areaId, ngoId } = parsed.data;

  const [area] = await db.select().from(areasTable).where(eq(areasTable.id, areaId));
  if (!area) { res.status(404).json({ error: "Area not found" }); return; }

  const [ngo] = await db.select().from(ngos2Table).where(eq(ngos2Table.id, ngoId));
  if (!ngo) { res.status(404).json({ error: "NGO not found" }); return; }

  const existing = await db
    .select()
    .from(areaClaimsTable)
    .where(and(eq(areaClaimsTable.areaId, areaId), eq(areaClaimsTable.ngoId, ngoId)));

  if (existing.length > 0) {
    res.status(400).json({ error: "This NGO has already claimed this area" });
    return;
  }

  await db.insert(areaClaimsTable).values({ areaId, ngoId });

  const newCount = area.ngoCount + 1;
  const newStatus = computeStatus(newCount);

  const [updated] = await db
    .update(areasTable)
    .set({ ngoCount: newCount, status: newStatus })
    .where(eq(areasTable.id, areaId))
    .returning();

  let warning: string | null = null;
  if (newCount > 3) {
    warning = `This area now has ${newCount} NGOs. Consider redirecting resources to uncovered areas.`;
  } else if (newCount === 3) {
    warning = "This area now has full coverage (3+ NGOs). Well done!";
  }

  res.status(201).json({ area: updated, warning });
});

router.post("/unclaim-area", async (req, res): Promise<void> => {
  const parsed = UnclaimAreaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { areaId, ngoId } = parsed.data;

  const [area] = await db.select().from(areasTable).where(eq(areasTable.id, areaId));
  if (!area) { res.status(404).json({ error: "Area not found" }); return; }

  const [claim] = await db
    .delete(areaClaimsTable)
    .where(and(eq(areaClaimsTable.areaId, areaId), eq(areaClaimsTable.ngoId, ngoId)))
    .returning();

  if (!claim) {
    res.status(400).json({ error: "This NGO has not claimed this area" });
    return;
  }

  const newCount = Math.max(0, area.ngoCount - 1);
  const newStatus = computeStatus(newCount);

  const [updated] = await db
    .update(areasTable)
    .set({ ngoCount: newCount, status: newStatus })
    .where(eq(areasTable.id, areaId))
    .returning();

  res.json(updated);
});

export default router;
