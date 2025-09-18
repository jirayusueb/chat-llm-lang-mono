import "dotenv/config";
import { Elysia } from "elysia";
import { openapiPlugin } from "@/plugins/openapi.plugin";
import { routers } from "@/routers";
import { auth } from "./lib/auth";
import { corsPlugin } from "./plugins/cors.plugin";
import { loggerPlugin } from "./plugins/logger.plugin";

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
  .use(routers)
  .onError(({ error }) => {
    console.error(error);
  })
  .listen(PORT);

export type App = typeof app;
