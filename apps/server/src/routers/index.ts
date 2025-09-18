import { Elysia } from "elysia";
import { chatRouter } from "./chat.router";
import { healthRouter } from "./health.router";

export const routers = new Elysia().use(chatRouter).use(healthRouter);
