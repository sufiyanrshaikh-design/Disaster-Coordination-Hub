import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ngosRouter from "./ngos";
import zonesRouter from "./zones";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ngosRouter);
router.use(zonesRouter);
router.use(dashboardRouter);

export default router;
