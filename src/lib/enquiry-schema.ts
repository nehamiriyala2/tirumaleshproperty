import { z } from "zod";

export const ENQUIRY_TYPES = ["enquiry", "callback"] as const;

export const enquirySchema = z.object({
  type: z.enum(ENQUIRY_TYPES).default("enquiry"),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(80, "Name is too long"),
  mobile: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s-]/g, ""))
    .refine((s) => /^(\+?91)?[6-9]\d{9}$/.test(s), "Enter a valid 10-digit Indian mobile number"),
  venture: z.string().trim().max(80).optional().default(""),
  plot: z.string().trim().max(40, "Plot number is too long").optional().default(""),
  message: z.string().trim().max(1000, "Message is too long").optional().default(""),
  /** Honeypot — must stay empty. */
  website: z.string().max(0).optional().default(""),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;
