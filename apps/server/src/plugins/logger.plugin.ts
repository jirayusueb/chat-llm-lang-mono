import { Elysia } from "elysia";
import logixlysia from "logixlysia";

export const loggerPlugin = new Elysia({ name: "logger" }).use(
  logixlysia({
    config: {
      showStartupMessage: true,
      startupMessageFormat: "simple",
      timestamp: {
        translateTime: "yyyy-mm-dd HH:MM:ss",
      },
      ip: true,
      customLogFormat:
        "🦊 {now} {level} {duration} {method} {pathname} {status} {message} {ip}",
    },
  })
);
