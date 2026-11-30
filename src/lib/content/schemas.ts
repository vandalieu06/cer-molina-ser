import { z } from "astro/zod";

export const imageRefSchema = z.object({
  publicId: z.string().trim().min(1),
  url: z.string().trim().url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const galleryImageSchema = imageRefSchema.extend({
  alt: z.string().trim().max(200).default(""),
});

export type ImageRef = z.infer<typeof imageRefSchema>;
export type GalleryImage = z.infer<typeof galleryImageSchema>;

export const slugSchema = z
  .string()
  .trim()
  .min(1, "El slug es obligatorio")
  .max(80, "El slug es demasiado largo")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones");

export const catStatusSchema = z.enum(["available", "adopted", "foster", "memory"]);
export const catSexSchema = z.enum(["m", "h", ""]);

export const catSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(80),
  slug: slugSchema,
  status: catStatusSchema,
  sex: catSexSchema,
  age: z.string().trim().max(40).default(""),
  color: z.string().trim().max(80).default(""),
  character: z.string().trim().max(160).default(""),
  note: z.string().trim().max(600).default(""),
  description: z.string().trim().max(4000).default(""),
  mainImage: imageRefSchema.nullable(),
  gallery: z.array(galleryImageSchema).max(4).default([]),
  alt: z.string().trim().max(200).default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
  archived: z.boolean().default(false),
});

export type CatStatus = z.infer<typeof catStatusSchema>;
export type CatSex = z.infer<typeof catSexSchema>;
export type CatInput = z.infer<typeof catSchema>;

export const POST_TAGS = [
  "Campaña",
  "Éxito",
  "Adopción",
  "Legal",
  "Voluntariado",
  "Eventos",
] as const;

export const postTagSchema = z.enum(POST_TAGS);

export const postSchema = z.object({
  title: z.string().trim().min(1, "El título es obligatorio").max(140),
  slug: slugSchema,
  excerpt: z.string().trim().max(300, "El extracto es demasiado largo").default(""),
  tag: postTagSchema,
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe ser YYYY-MM-DD"),
  content: z.string().trim().min(1, "El contenido es obligatorio").max(50000),
  cover: imageRefSchema.nullable(),
  coverAlt: z.string().trim().max(200).default(""),
  published: z.boolean().default(false),
  authorUid: z.string().default(""),
  authorName: z.string().default(""),
  archived: z.boolean().default(false),
});

export type PostTag = z.infer<typeof postTagSchema>;
export type PostInput = z.infer<typeof postSchema>;

export const teamSchema = z.object({
  name: z.string().trim().max(120).default(""),
  role: z.string().trim().min(1, "El rol es obligatorio").max(120),
  bio: z.string().trim().max(600).default(""),
  photo: imageRefSchema.nullable(),
  alt: z.string().trim().max(200).default(""),
  published: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
  archived: z.boolean().default(false),
});

export type TeamInput = z.infer<typeof teamSchema>;

export const RESOURCE_SECTIONS = ["recursos", "voluntariado"] as const;
export const resourceSectionSchema = z.enum(RESOURCE_SECTIONS);

export const RESOURCE_ICONS = [
  "book",
  "document",
  "legal",
  "agreement",
  "protocol",
  "download",
  "care",
] as const;
export const resourceIconSchema = z.enum(RESOURCE_ICONS);

export const resourceSchema = z.object({
  section: resourceSectionSchema,
  title: z.string().trim().min(1, "El título es obligatorio").max(160),
  description: z.string().trim().max(500).default(""),
  url: z.string().trim().max(500).default(""),
  icon: resourceIconSchema,
  active: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
  archived: z.boolean().default(false),
});

export type ResourceSection = z.infer<typeof resourceSectionSchema>;
export type ResourceIcon = z.infer<typeof resourceIconSchema>;
export type ResourceInput = z.infer<typeof resourceSchema>;

export const userRoleSchema = z.enum(["admin", "editor"]);

export const userDocSchema = z.object({
  email: z.string().trim().email(),
  displayName: z.string().trim().max(120).default(""),
  role: userRoleSchema,
  active: z.boolean().default(true),
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type UserDocInput = z.infer<typeof userDocSchema>;
