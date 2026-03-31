import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, ngos2Table, areaClaimsTable } from "@workspace/db";
import { RegisterNgoBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/register-ngo", async (req, res): Promise<void> => {
  const parsed = RegisterNgoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ngo] = await db.insert(ngos2Table).values(parsed.data).returning();

  res.status(201).json({ ...ngo, claimCount: 0 });
});

router.get("/ngos", async (_req, res): Promise<void> => {
  const ngos = await db
    .select({
      id: ngos2Table.id,
      name: ngos2Table.name,
      contact: ngos2Table.contact,
      resources: ngos2Table.resources,
      color: ngos2Table.color,
      createdAt: ngos2Table.createdAt,
      claimCount: count(areaClaimsTable.id),
    })
    .from(ngos2Table)
    .leftJoin(areaClaimsTable, eq(areaClaimsTable.ngoId, ngos2Table.id))
    .groupBy(ngos2Table.id)
    .orderBy(ngos2Table.createdAt);

  res.json(ngos.map((n) => ({ ...n, claimCount: Number(n.claimCount) })));
});

router.get("/ngos/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [row] = await db
    .select({
      id: ngos2Table.id,
      name: ngos2Table.name,
      contact: ngos2Table.contact,
      resources: ngos2Table.resources,
      color: ngos2Table.color,
      createdAt: ngos2Table.createdAt,
      claimCount: count(areaClaimsTable.id),
    })
    .from(ngos2Table)
    .leftJoin(areaClaimsTable, eq(areaClaimsTable.ngoId, ngos2Table.id))
    .groupBy(ngos2Table.id)
    .where(eq(ngos2Table.id, id));

  if (!row) { res.status(404).json({ error: "NGO not found" }); return; }

  res.json({ ...row, claimCount: Number(row.claimCount) });
});

router.delete("/ngos/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [ngo] = await db.delete(ngos2Table).where(eq(ngos2Table.id, id)).returning();
  if (!ngo) { res.status(404).json({ error: "NGO not found" }); return; }

  res.sendStatus(204);
});

export default router;
