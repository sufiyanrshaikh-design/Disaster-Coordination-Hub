import { Router, type IRouter } from "express";
import { eq, sum, count, sql } from "drizzle-orm";
import { db, zonesTable, ngosTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetZoneStatusBreakdownResponse,
  GetNgoActivityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const [ngoStats] = await db
    .select({
      totalNgos: count(ngosTable.id),
      activeNgos: sql<number>`count(case when ${ngosTable.status} = 'active' then 1 end)`,
    })
    .from(ngosTable);

  const [zoneStats] = await db
    .select({
      totalZones: count(zonesTable.id),
      activeZones: sql<number>`count(case when ${zonesTable.status} = 'active' then 1 end)`,
      totalPopulation: sql<number>`coalesce(sum(${zonesTable.populationAffected}), 0)`,
      coverageGaps: sql<number>`count(case when ${zonesTable.status} = 'abandoned' then 1 end)`,
    })
    .from(zonesTable);

  const summary = {
    totalNgos: Number(ngoStats?.totalNgos ?? 0),
    activeNgos: Number(ngoStats?.activeNgos ?? 0),
    totalZones: Number(zoneStats?.totalZones ?? 0),
    activeZones: Number(zoneStats?.activeZones ?? 0),
    totalPopulationCovered: Number(zoneStats?.totalPopulation ?? 0),
    coverageGaps: Number(zoneStats?.coverageGaps ?? 0),
  };

  res.json(GetDashboardSummaryResponse.parse(summary));
});

router.get("/dashboard/zone-status-breakdown", async (req, res): Promise<void> => {
  const breakdown = await db
    .select({
      status: zonesTable.status,
      count: count(zonesTable.id),
    })
    .from(zonesTable)
    .groupBy(zonesTable.status)
    .orderBy(zonesTable.status);

  res.json(GetZoneStatusBreakdownResponse.parse(breakdown.map(r => ({ ...r, count: Number(r.count) }))));
});

router.get("/dashboard/ngo-activity", async (req, res): Promise<void> => {
  const activity = await db
    .select({
      ngoId: ngosTable.id,
      ngoName: ngosTable.name,
      ngoColor: ngosTable.color,
      zoneCount: count(zonesTable.id),
      activeZones: sql<number>`count(case when ${zonesTable.status} = 'active' then 1 end)`,
      populationCovered: sql<number>`coalesce(sum(${zonesTable.populationAffected}), 0)`,
      lastActivity: sql<Date>`max(${zonesTable.updatedAt})`,
    })
    .from(ngosTable)
    .leftJoin(zonesTable, eq(zonesTable.ngoId, ngosTable.id))
    .groupBy(ngosTable.id, ngosTable.name, ngosTable.color)
    .orderBy(sql`max(${zonesTable.updatedAt}) desc nulls last`);

  const mapped = activity.map((r) => ({
    ngoId: r.ngoId,
    ngoName: r.ngoName,
    ngoColor: r.ngoColor,
    zoneCount: Number(r.zoneCount),
    activeZones: Number(r.activeZones),
    populationCovered: Number(r.populationCovered),
    lastActivity: r.lastActivity ?? new Date(),
  }));

  res.json(GetNgoActivityResponse.parse(mapped));
});

export default router;
