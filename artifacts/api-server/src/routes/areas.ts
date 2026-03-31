import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, areasTable } from "@workspace/db";
import {
  CreateAreaBody,
  UpdateAreaBody,
  ListAreasQueryParams,
  ListAreasResponseItem,
  GetAreaResponse,
  UpdateAreaResponse,
} from "@workspace/api-zod";
import { areaClaimsTable, ngos2Table } from "@workspace/db";

const router: IRouter = Router();

function computeStatus(ngoCount: number): string {
  if (ngoCount === 0) return "RED";
  if (ngoCount <= 2) return "YELLOW";
  return "GREEN";
}

router.get("/areas", async (req, res): Promise<void> => {
  const params = ListAreasQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.status != null) conditions.push(eq(areasTable.status, params.data.status));
  if (params.data.disasterType != null) conditions.push(eq(areasTable.disasterType, params.data.disasterType));

  const query = db.select().from(areasTable);
  const areas = conditions.length > 0
    ? await query.where(and(...conditions)).orderBy(areasTable.createdAt)
    : await query.orderBy(areasTable.createdAt);

  res.json(areas.map((a) => ListAreasResponseItem.parse(a)));
});

router.post("/areas", async (req, res): Promise<void> => {
  const parsed = CreateAreaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [area] = await db.insert(areasTable).values({
    ...parsed.data,
    ngoCount: 0,
    status: "RED",
  }).returning();

  res.status(201).json(GetAreaResponse.parse(area));
});

router.get("/areas/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [area] = await db.select().from(areasTable).where(eq(areasTable.id, id));
  if (!area) { res.status(404).json({ error: "Area not found" }); return; }

  const claims = await db
    .select({
      id: areaClaimsTable.id,
      areaId: areaClaimsTable.areaId,
      ngoId: areaClaimsTable.ngoId,
      ngoName: ngos2Table.name,
      ngoContact: ngos2Table.contact,
      ngoResources: ngos2Table.resources,
      ngoColor: ngos2Table.color,
      claimedAt: areaClaimsTable.claimedAt,
    })
    .from(areaClaimsTable)
    .innerJoin(ngos2Table, eq(areaClaimsTable.ngoId, ngos2Table.id))
    .where(eq(areaClaimsTable.areaId, id));

  res.json(GetAreaResponse.parse({ ...area, claims }));
});

router.patch("/areas/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateAreaBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [area] = await db.update(areasTable).set(parsed.data).where(eq(areasTable.id, id)).returning();
  if (!area) { res.status(404).json({ error: "Area not found" }); return; }

  res.json(UpdateAreaResponse.parse(area));
});

router.delete("/areas/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [area] = await db.delete(areasTable).where(eq(areasTable.id, id)).returning();
  if (!area) { res.status(404).json({ error: "Area not found" }); return; }

  res.sendStatus(204);
});

export { computeStatus };
export default router;
