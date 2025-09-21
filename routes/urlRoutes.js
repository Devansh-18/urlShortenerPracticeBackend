import { Router } from "express";
import { Log } from "../logger.js";
import { createShortUrl, redirectAndGetStats } from "../controllers/UrlController.js";
import { loggingMiddleware } from "../middleware/logger.js";

const router = Router();
router.use(loggingMiddleware);

// create short URL
router.post("/shorturl", createShortUrl);

// redirect + stats
router.get("/shorturls/:shortcode", redirectAndGetStats);

export default router;
