import "dotenv/config";
import { Elysia } from "elysia";
import { auth } from "./lib/auth";
import { corsPlugin } from "./plugins/cors.plugin";
import { loggerPlugin } from "./plugins/logger.plugin";
import { healthRouter } from "./routers/health";

const PORT = 3000;
const METHOD_NOT_ALLOWED = 405;

const app = new Elysia()
  .use(loggerPlugin)
  .use(corsPlugin)
  .all("/api/auth/*", (context) => {
    const { request } = context;
    if (["POST", "GET"].includes(request.method)) {
      return auth.handler(request);
    }
    context.error(METHOD_NOT_ALLOWED);
  })
  .use(healthRouter)
  .get("/", () => "OK")
  .listen(PORT);

export type App = typeof app;
