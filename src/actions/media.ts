import { defineAction } from "astro:actions";
import { z } from "astro/zod";

import { requireActorAction } from "./guard";
import { signUpload, toMediaScope } from "@lib/cloudinary/sign";

export const media = {
  /** Firma una subida directa a Cloudinary. Requiere sesión. */
  signUpload: defineAction({
    input: z.object({
      scope: z.enum(["cats", "posts", "team"]),
    }),
    handler: async ({ scope }, context) => {
      requireActorAction(context.locals);
      return signUpload(toMediaScope(scope));
    },
  }),
};
