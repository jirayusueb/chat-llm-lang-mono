import "dotenv/config";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { auth } from "./lib/auth";

const PORT = 3000;
const METHOD_NOT_ALLOWED = 405;

const _app = new Elysia()
  .use(
    cors({
      origin: process.env.CORS_ORIGIN || "",
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    })
  )
  .all("/api/auth/*", (context) => {
    const { request } = context;
    if (["POST", "GET"].includes(request.method)) {
      return auth.handler(request);
    }
    context.error(METHOD_NOT_ALLOWED);
  })
  .get("/", () => "OK")
  .listen(PORT, () => {
    // Server startup logging
    process.stdout.write(`Server is running on http://localhost:${PORT}\n`);
  });
