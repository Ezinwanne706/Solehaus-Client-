export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export const NIGERIAN_STATES = [
  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta",
  "Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi",
  "Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto",
  "Taraba","Yobe","Zamfara",
] as const;

export const CATEGORY_LABEL: Record<string, string> = {
  SNEAKERS: "Sneakers",
  SANDALS: "Sandals",
  SLIDES: "Slides",
  FORMAL: "Formal Footwear",
  CASUAL: "Casual Footwear",
};

export const SLUG_TO_CATEGORY: Record<string, string> = {
  sneakers: "SNEAKERS",
  sandals: "SANDALS",
  slides: "SLIDES",
  formal: "FORMAL",
  casual: "CASUAL",
};

export const PAYMENT_LABEL: Record<string, string> = {
  AWAITING_PAYMENT: "Awaiting Payment",
  RECEIPT_SUBMITTED: "Receipt Submitted — Awaiting Admin Verification",
  PAYMENT_CONFIRMED: "Payment Confirmed",
  PAYMENT_REJECTED: "Payment Not Verified — Please Contact Us",
};

export const FULFILMENT_LABEL: Record<string, string> = {
  PENDING: "Awaiting Processing",
  PROCESSING: "Processing",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};
