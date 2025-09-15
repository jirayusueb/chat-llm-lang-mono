import "dotenv/config";
import { Elysia } from "elysia";
import { openapiPlugin } from "@/plugins/openapi.plugin";
import { auth } from "./lib/auth";
import { corsPlugin } from "./plugins/cors.plugin";
import { loggerPlugin } from "./plugins/logger.plugin";
import { chatRouter, chatV2Router } from "./routers/chat";
import { healthRouter } from "./routers/health";

const PORT = 3000;
const METHOD_NOT_ALLOWED = 405;

const app = new Elysia()
  .use(loggerPlugin)
  .use(corsPlugin)
  .use(openapiPlugin)
  .all("/api/auth/*", ({ request, set }) => {
    if (["POST", "GET"].includes(request.method)) {
      return auth.handler(request);
    }
    set.status = METHOD_NOT_ALLOWED;
    return { error: "Method not allowed" };
  })
  .use(healthRouter)
  .use(chatRouter)
  .use(chatV2Router)
  .onError(({ error }) => {
    // biome-ignore lint/suspicious/noConsole: <explanation>
    console.error(error);
  })
  .listen(PORT);

export type App = typeof app;
