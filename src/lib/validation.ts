import { z } from "zod";
export const credentials = z.object({
  email: z
    .email()
    .max(254)
    .transform((s) => s.toLowerCase()),
  password: z.string().min(8).max(72),
});
export const registration = credentials.extend({
  name: z.string().trim().min(2).max(80),
  role: z.enum(["buyer", "vendor"]),
});
export const productSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  category: z.coerce.number().int().positive(),
  price: z.coerce.number().int().min(1).max(100000000),
  stock: z.coerce.number().int().min(0).max(100000),
  status: z.enum(["draft", "published"]),
});
export const quantity = z.coerce.number().int().min(1).max(100);
export const safeNext = (value: unknown) =>
  typeof value === "string" &&
  value.startsWith("/") &&
  !value.startsWith("//") &&
  !value.includes("\\") &&
  !/[\x00-\x20]/.test(value)
    ? value
    : "/";
export const money = (cents: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(cents / 100);
export const positiveId = (value: unknown) =>
  z.coerce.number().int().positive().max(2147483647).safeParse(value);
