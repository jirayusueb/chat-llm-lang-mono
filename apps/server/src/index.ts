import "dotenv/config";
import { Elysia } from "elysia";
import { auth } from "./lib/auth";
import { corsPlugin } from "./plugins/cors.plugin";
import { loggerPlugin } from "./plugins/logger.plugin";
import { chatRouter } from "./routers/chat";
import { healthRouter } from "./routers/health";

const PORT = 3000;
const METHOD_NOT_ALLOWED = 405;

const app = new Elysia()
  .use(loggerPlugin)
  .use(corsPlugin)
  .all("/api/auth/*", ({ request, set }) => {
    if (["POST", "GET"].includes(request.method)) {
      return auth.handler(request);
    }
    set.status = METHOD_NOT_ALLOWED;
    return { error: "Method not allowed" };
  })
  .use(healthRouter)
  .use(chatRouter)
  .get("/", () => "OK")
  .listen(PORT);

export type App = typeof app;
