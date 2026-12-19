import { z } from "zod";
import { NIGERIAN_STATES } from "./format";

const phone = z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 14, "Enter a valid phone number");

export const cartLine = z.object({
  productId: z.string().min(1),
  size: z.number().int().min(20).max(60),
  quantity: z.number().int().min(1).max(10),
});

export const checkoutSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  email: z.string().trim().email("Enter a valid email address").max(120),
  phone,
  whatsapp: phone,
  state: z.enum(NIGERIAN_STATES, { errorMap: () => ({ message: "Select your state" }) }),
  city: z.string().trim().min(1, "City is required").max(80),
  area: z.string().trim().max(80).optional().default(""),
  address: z.string().trim().min(5, "Enter your full delivery address").max(300),
  landmark: z.string().trim().max(120).optional().default(""),
  instructions: z.string().trim().max(300).optional().default(""),
  items: z.array(cartLine).min(1, "Your cart is empty").max(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
