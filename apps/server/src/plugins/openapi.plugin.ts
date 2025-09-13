import { openapi } from "@elysiajs/openapi";
import { fromTypes } from "@elysiajs/openapi/gen";

export const openapiPlugin = openapi({
  references: fromTypes("src/index.ts"),
});
