import { ActionError, defineAction } from "astro:actions";

import { requireActorAction } from "./guard";
import { requestRebuild } from "@lib/admin/rebuild";

export const rebuild = {
  publicSite: defineAction({
    accept: "form",
    handler: async (_input, context) => {
      const user = requireActorAction(context.locals);

      try {
        const result = await requestRebuild(user);
        return { ok: true, requestedAt: result.requestedAt };
      } catch (error) {
        throw new ActionError({
          code: "BAD_REQUEST",
          message:
            error instanceof Error
              ? error.message
              : "No se ha podido pedir la actualización.",
        });
      }
    },
  }),
};
