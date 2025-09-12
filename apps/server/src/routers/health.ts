import { Elysia } from "elysia";

export const healthRouter = new Elysia({ prefix: "/health" }).get("/", () => {
  const startTime = Date.now();
  const responseTime = Date.now() - startTime;

  return {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: "1.0.0",
    responseTime,
  };
});
