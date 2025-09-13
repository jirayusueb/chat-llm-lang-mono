import { Elysia } from "elysia";
import { authPlugin } from "@/plugins/auth.plugin";

export const healthRouter = new Elysia({ prefix: "/health" })
  .use(authPlugin)
  .get("/", () => {
    const startTime = Date.now();
    const responseTime = Date.now() - startTime;

    return {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: "1.0.0",
      responseTime,
    };
  });
