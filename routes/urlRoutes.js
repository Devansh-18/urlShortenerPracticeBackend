import { Router } from "express";
import { Log } from "../middleware/logger.js";
import { createShortUrl, redirectAndGetStats } from "../controllers/UrlController.js";

const router = Router();
router.use(Log);

// create short URL
router.post("/shorturl", createShortUrl);

// redirect + stats
router.get("/shorturls/:shortcode", redirectAndGetStats);

export default router;
