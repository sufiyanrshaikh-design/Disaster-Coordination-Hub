import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, zonesTable, ngosTable } from "@workspace/db";
import {
  CreateZoneBody,
  UpdateZoneBody,
  ListZonesQueryParams,
  ListZonesResponseItem,
  GetZoneResponse,
  UpdateZoneResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/zones", async (req, res): Promise<void> => {
  const params = ListZonesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db
    .select({
      id: zonesTable.id,
      ngoId: zonesTable.ngoId,
      ngoName: ngosTable.name,
      ngoColor: ngosTable.color,
      name: zonesTable.name,
      description: zonesTable.description,
      status: zonesTable.status,
      disasterType: zonesTable.disasterType,
      centerLat: zonesTable.centerLat,
      centerLng: zonesTable.centerLng,
      radiusKm: zonesTable.radiusKm,
      populationAffected: zonesTable.populationAffected,
      notes: zonesTable.notes,
      createdAt: zonesTable.createdAt,
      updatedAt: zonesTable.updatedAt,
    })
    .from(zonesTable)
    .innerJoin(ngosTable, eq(zonesTable.ngoId, ngosTable.id))
    .$dynamic();

  const conditions = [];
  if (params.data.ngoId != null) {
    conditions.push(eq(zonesTable.ngoId, params.data.ngoId));
  }
  if (params.data.status != null) {
    conditions.push(eq(zonesTable.status, params.data.status));
  }

  if (conditions.length > 0) {
    const { and } = await import("drizzle-orm");
    query = query.where(and(...conditions));
  }

  const zones = await query.orderBy(zonesTable.createdAt);
  res.json(zones.map((z) => ListZonesResponseItem.parse(z)));
});

router.post("/zones", async (req, res): Promise<void> => {
  const parsed = CreateZoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const ngo = await db.select().from(ngosTable).where(eq(ngosTable.id, parsed.data.ngoId)).limit(1);
  if (!ngo.length) {
    res.status(400).json({ error: "NGO not found" });
    return;
  }

  const [zone] = await db.insert(zonesTable).values(parsed.data).returning();

  const enriched = {
    ...zone,
    ngoName: ngo[0].name,
    ngoColor: ngo[0].color,
  };

  res.status(201).json(GetZoneResponse.parse(enriched));
});

router.get("/zones/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [zone] = await db
    .select({
      id: zonesTable.id,
      ngoId: zonesTable.ngoId,
      ngoName: ngosTable.name,
      ngoColor: ngosTable.color,
      name: zonesTable.name,
      description: zonesTable.description,
      status: zonesTable.status,
      disasterType: zonesTable.disasterType,
      centerLat: zonesTable.centerLat,
      centerLng: zonesTable.centerLng,
      radiusKm: zonesTable.radiusKm,
      populationAffected: zonesTable.populationAffected,
      notes: zonesTable.notes,
      createdAt: zonesTable.createdAt,
      updatedAt: zonesTable.updatedAt,
    })
    .from(zonesTable)
    .innerJoin(ngosTable, eq(zonesTable.ngoId, ngosTable.id))
    .where(eq(zonesTable.id, id));

  if (!zone) {
    res.status(404).json({ error: "Zone not found" });
    return;
  }

  res.json(GetZoneResponse.parse(zone));
});

router.patch("/zones/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateZoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(zonesTable)
    .set(parsed.data)
    .where(eq(zonesTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Zone not found" });
    return;
  }

  const ngo = await db.select().from(ngosTable).where(eq(ngosTable.id, updated.ngoId)).limit(1);
  const enriched = {
    ...updated,
    ngoName: ngo[0]?.name ?? "",
    ngoColor: ngo[0]?.color ?? "#3b82f6",
  };

  res.json(UpdateZoneResponse.parse(enriched));
});

router.delete("/zones/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [zone] = await db
    .delete(zonesTable)
    .where(eq(zonesTable.id, id))
    .returning();

  if (!zone) {
    res.status(404).json({ error: "Zone not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
