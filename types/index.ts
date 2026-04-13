// Shared types — will be augmented with Supabase generated types in Phase 2

export type UserRole = "admin" | "staff" | "read_only";

export type BookingStatus =
  | "pending"
  | "paid"
  | "in_progress"
  | "completed"
  | "picked_up"
  | "cancelled";

export type PaymentStatus = "pending" | "success" | "refunded" | "failed";

export type ServiceMethod = "drop_off" | "pickup" | "courier";

export type PaymentProvider = "stripe" | "cash" | "card_terminal";

export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export type ProductCategory = "refurbished_phone" | "accessory" | "audio" | "power";

export type ProductCondition = "like_new" | "good" | "fair" | "na";

export type BookingSource = "website" | "admin";

/** Server Action return type */
export type ActionResult<T = void> =
  | { data: T; error: null }
  | { data: null; error: string };
