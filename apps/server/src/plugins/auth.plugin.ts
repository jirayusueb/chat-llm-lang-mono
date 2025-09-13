import { Elysia } from "elysia";
import { auth } from "../lib/auth";

const UNAUTHORIZED = 401;

export const authPlugin = new Elysia({ name: "auth" }).macro({
  auth: {
    async resolve({ status, request: { headers } }) {
      const session = await auth.api.getSession({
        headers,
      });

      if (!session) {
        return status(UNAUTHORIZED);
      }

      return {
        user: session.user,
        session: session.session,
      };
    },
  },
});
