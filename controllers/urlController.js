import crypto from "crypto";
import axios from "axios";
import Url from "../models/Url.js";
import Click from "../models/Click.js";
import { Log } from "../middleware/logger.js";

const BASE_URL = "http://localhost:5000"; // update with your domain
const GEO_API = "https://ipapi.co";

// generate shortcode
function generateShortUrl(length = 6) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const randomBytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[randomBytes[i] % chars.length];
  }
  return result;
}

// CREATE SHORT URL
export async function createShortUrl(req, res) {
  try {
    const { url, shortcode } = req.body;

    if (!url) {
      await Log("backend", "error", "controller", "URL is required in request body");
      return res.status(400).json({ error: "URL is required" });
    }

    const code = shortcode || generateShortUrl(6);
    const expiryDate = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes from now

    const newUrl = new Url({ shortcode: code, originalUrl: url, expiry: expiryDate });
    await newUrl.save();

    await Log("backend", "info", "controller", `Created short URL: ${BASE_URL}/${code}`);

    res.status(201).json({
      shortlink: `${BASE_URL}/stats/${code}`,
      expiry: expiryDate.toISOString(),
    });
  } catch (err) {
    await Log("backend", "error", "controller", `Failed to create short URL: ${err.message}`);
    res.status(500).json({ error: "Server error", details: err.message });
  }
}

// REDIRECT + RETURN STATS
export async function redirectAndGetStats(req, res) {
  try {
    const { shortcode } = req.params;
    const record = await Url.findOne({ shortcode });

    if (!record) {
      await Log("backend", "warn", "controller", `Shortcode not found: ${shortcode}`);
      return res.status(404).json({ error: "Shortcode not found" });
    }

    if (new Date() > record.expiry) {
      await Log("backend", "warn", "controller", `Short link expired: ${shortcode}`);
      return res.status(410).json({ error: "Short link expired" });
    }

    // increment clicks
    record.clicks += 1;
    await record.save();

    // log click info
    let location = "Unknown";
    try {
      const geoRes = await axios.get(`${GEO_API}/${req.ip}/country_name/`);
      location = geoRes.data || "Unknown";
    } catch {}

    const click = new Click({
      shortcode,
      referrer: req.get("referer") || null,
      location,
    });
    await click.save();

    await Log("backend", "info", "controller", `Redirect + stats for shortcode ${shortcode} from ${req.ip}`);

    // Send stats + original URL for front-end redirect
    res.json({
      redirectTo: record.originalUrl,
      originalUrl: record.originalUrl,
      createdAt: record.createdAt,
      expiry: record.expiry,
      totalClicks: record.clicks,
      clickData: await Click.find({ shortcode }).then((clicks) =>
        clicks.map((c) => ({
          timestamp: c.timestamp,
          referrer: c.referrer,
          location: c.location,
        }))
      ),
    });
  } catch (err) {
    await Log("backend", "error", "controller", `Redirect+Stats failed for ${req.params.shortcode}: ${err.message}`);
    res.status(500).json({ error: "Server error", details: err.message });
  }
};
