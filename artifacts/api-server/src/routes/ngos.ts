import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ngosTable } from "@workspace/db";
import {
  CreateNgoBody,
  UpdateNgoBody,
  GetNgoResponse,
  UpdateNgoResponse,
  ListNgosResponseItem,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ngos", async (req, res): Promise<void> => {
  const ngos = await db.select().from(ngosTable).orderBy(ngosTable.createdAt);
  res.json(ngos.map((n) => ListNgosResponseItem.parse(n)));
});

router.post("/ngos", async (req, res): Promise<void> => {
  const parsed = CreateNgoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ngo] = await db.insert(ngosTable).values(parsed.data).returning();
  res.status(201).json(GetNgoResponse.parse(ngo));
});

router.get("/ngos/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [ngo] = await db.select().from(ngosTable).where(eq(ngosTable.id, id));
  if (!ngo) {
    res.status(404).json({ error: "NGO not found" });
    return;
  }

  res.json(GetNgoResponse.parse(ngo));
});

router.patch("/ngos/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateNgoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ngo] = await db
    .update(ngosTable)
    .set(parsed.data)
    .where(eq(ngosTable.id, id))
    .returning();

  if (!ngo) {
    res.status(404).json({ error: "NGO not found" });
    return;
  }

  res.json(UpdateNgoResponse.parse(ngo));
});

router.delete("/ngos/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [ngo] = await db
    .delete(ngosTable)
    .where(eq(ngosTable.id, id))
    .returning();

  if (!ngo) {
    res.status(404).json({ error: "NGO not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
