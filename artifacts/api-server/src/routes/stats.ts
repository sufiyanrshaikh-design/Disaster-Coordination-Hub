import { Router, type IRouter } from "express";
import { eq, count, sql } from "drizzle-orm";
import { db, areasTable, ngos2Table } from "@workspace/db";
import { GetStatsResponse, GetPriorityAreasResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (_req, res): Promise<void> => {
  const [areaStats] = await db
    .select({
      totalAreas: count(areasTable.id),
      redZones: sql<number>`count(case when ${areasTable.status} = 'RED' then 1 end)`,
      yellowZones: sql<number>`count(case when ${areasTable.status} = 'YELLOW' then 1 end)`,
      greenZones: sql<number>`count(case when ${areasTable.status} = 'GREEN' then 1 end)`,
      totalPopulation: sql<number>`coalesce(sum(${areasTable.population}), 0)`,
      coveredPopulation: sql<number>`coalesce(sum(case when ${areasTable.status} != 'RED' then ${areasTable.population} else 0 end), 0)`,
    })
    .from(areasTable);

  const [ngoRow] = await db.select({ totalNgos: count(ngos2Table.id) }).from(ngos2Table);

  const redZones = Number(areaStats?.redZones ?? 0);
  const stats = {
    totalAreas: Number(areaStats?.totalAreas ?? 0),
    totalNgos: Number(ngoRow?.totalNgos ?? 0),
    redZones,
    yellowZones: Number(areaStats?.yellowZones ?? 0),
    greenZones: Number(areaStats?.greenZones ?? 0),
    totalPopulation: Number(areaStats?.totalPopulation ?? 0),
    coveredPopulation: Number(areaStats?.coveredPopulation ?? 0),
    highPriorityCount: redZones,
  };

  res.json(GetStatsResponse.parse(stats));
});

router.get("/stats/priority-areas", async (_req, res): Promise<void> => {
  const areas = await db
    .select()
    .from(areasTable)
    .where(eq(areasTable.status, "RED"))
    .orderBy(areasTable.population);

  res.json(GetPriorityAreasResponse.parse(areas));
});

export default router;
