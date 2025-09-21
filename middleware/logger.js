import { Log } from "../logger.js";

export async function loggingMiddleware(req, res, next) {
  const start = Date.now();

  res.on("finish", async () => {
    const duration = Date.now() - start;
    const status = res.statusCode;

    let level = "info";
    if (status >= 500) level = "error";
    else if (status >= 400) level = "warn";

    await Log(
      "backend",
      level,
      "route",
      `${req.method} ${req.originalUrl} - ${status} [${duration}ms]`
    );
  });

  next();
}
