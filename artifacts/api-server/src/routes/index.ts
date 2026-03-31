import { Router, type IRouter } from "express";
import healthRouter from "./health";
import areasRouter from "./areas";
import claimsRouter from "./claims";
import ngos2Router from "./ngos2";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(areasRouter);
router.use(claimsRouter);
router.use(ngos2Router);
router.use(statsRouter);

export default router;
