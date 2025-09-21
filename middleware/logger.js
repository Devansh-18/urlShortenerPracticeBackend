import axios from "axios";

const LOG_API_URL = "http://20.244.56.144/evaluation-service/logs";

const validStacks = ["backend", "frontend"];
const validLevels = ["debug", "info", "warn", "error", "fatal"];
const validBackendPackages = [
  "cache",
  "controller",
  "cron_job",
  "db",
  "domain",
  "handler",
  "repository",
  "route",
  "service",
];

/**
 * Reusable Log function
 * @param {string} stack - backend | frontend
 * @param {string} level - debug | info | warn | error | fatal
 * @param {string} packageName - module generating the log
 * @param {string} message - description of event
 */
export async function Log(stack, level, packageName, message) {
  try {
    if (!validStacks.includes(stack)) {
      throw new Error(`Invalid stack: ${stack}`);
    }
    if (!validLevels.includes(level)) {
      throw new Error(`Invalid level: ${level}`);
    }
    if (stack === "backend" && !validBackendPackages.includes(packageName)) {
      throw new Error(`Invalid backend package: ${packageName}`);
    }

    await axios.post(LOG_API_URL, {
      stack,
      level,
      package: packageName,
      message,
    });
  } catch (err) {
    console.error("Logging failed:", err.message);
  }
}
