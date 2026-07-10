export const APP_NAME = "Dropship Platform";

export const USER_ROLES = {
  ADMIN: "admin",
  CUSTOMER: "customer",
} as const;

export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  FORWARDED_TO_SUPPLIER: "forwarded_to_supplier",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURNED: "returned",
  REFUNDED: "refunded",
} as const;

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

export const PAGE_SIZE_DEFAULT = 20;

export const CLOUDINARY_FOLDERS = {
  PRODUCTS: "dropship/products",
  BANNERS: "dropship/banners",
  CATEGORIES: "dropship/categories",
  AVATARS: "dropship/avatars",
} as const;
