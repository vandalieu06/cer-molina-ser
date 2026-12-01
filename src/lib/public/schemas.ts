import { z } from "astro/zod";

import {
  catSexSchema,
  catStatusSchema,
  postTagSchema,
  resourceIconSchema,
  resourceSectionSchema,
  slugSchema,
} from "@lib/content/schemas";

export const publicImageSchema = z.object({
  publicId: z.string().trim().min(1),
  url: z.string().trim().url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const publicGalleryImageSchema = publicImageSchema.extend({
  alt: z.string().trim().max(200).default(""),
});

export const publicCatSchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: slugSchema,
  status: catStatusSchema,
  sex: catSexSchema,
  age: z.string().trim().max(40).default(""),
  color: z.string().trim().max(80).default(""),
  character: z.string().trim().max(160).default(""),
  note: z.string().trim().max(600).default(""),
  description: z.string().trim().max(4000).default(""),
  mainImage: publicImageSchema.nullable(),
  gallery: z.array(publicGalleryImageSchema).max(4).default([]),
  alt: z.string().trim().max(200).default(""),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const publicPostSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(140),
  excerpt: z.string().trim().max(300).default(""),
  tag: postTagSchema,
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe ser YYYY-MM-DD"),
  content: z.string().trim().min(1).max(50000),
  cover: publicImageSchema.nullable(),
  coverAlt: z.string().trim().max(200).default(""),
});

export const publicTeamSchema = z.object({
  role: z.string().trim().min(1).max(120),
  name: z.string().trim().max(120).default(""),
  bio: z.string().trim().max(600).default(""),
  photo: publicImageSchema.nullable(),
  alt: z.string().trim().max(200).default(""),
  order: z.number().int().min(0).default(0),
});

export const publicResourceSchema = z.object({
  section: resourceSectionSchema,
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(500).default(""),
  url: z.string().trim().url().max(500),
  icon: resourceIconSchema,
  order: z.number().int().min(0).default(0),
  placeholder: z.boolean().default(false),
});

export const publicCountSchema = z.object({
  public: z.number().int().nonnegative(),
  discarded: z.number().int().nonnegative(),
});

export const publicMetaSchema = z.object({
  schemaVersion: z.literal(1),
  generatedAt: z.string().trim().min(1),
  projectId: z.string().trim().min(1),
  counts: z.object({
    cats: publicCountSchema,
    posts: publicCountSchema,
    team: publicCountSchema,
    resources: publicCountSchema,
  }),
  placeholders: z.number().int().nonnegative().default(0),
});

export const publicCatsFileSchema = z.array(publicCatSchema);
export const publicPostsFileSchema = z.array(publicPostSchema);
export const publicTeamFileSchema = z.array(publicTeamSchema);
export const publicResourcesFileSchema = z.array(publicResourceSchema);

export type PublicImage = z.infer<typeof publicImageSchema>;
export type PublicGalleryImage = z.infer<typeof publicGalleryImageSchema>;
export type PublicCat = z.infer<typeof publicCatSchema>;
export type PublicPost = z.infer<typeof publicPostSchema>;
export type PublicTeam = z.infer<typeof publicTeamSchema>;
export type PublicResource = z.infer<typeof publicResourceSchema>;
export type PublicMeta = z.infer<typeof publicMetaSchema>;
