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
