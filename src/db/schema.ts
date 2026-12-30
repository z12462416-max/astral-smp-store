import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/** Everything sold in the store. Seeded from src/lib/catalog.ts, then editable in the DB. */
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 80 }).notNull(),
  category: varchar("category", { length: 16 }).notNull(), // rank | crate | coins
  priceCents: integer("price_cents").notNull(),
  tier: integer("tier").notNull().default(0),
  tagline: varchar("tagline", { length: 160 }).notNull().default(""),
  description: text("description").notNull().default(""),
  theme: varchar("theme", { length: 24 }).notNull().default("violet"),
  model: varchar("model", { length: 32 }).notNull().default("stardust"),
  badge: varchar("badge", { length: 32 }),
  perks: jsonb("perks").$type<string[]>().notNull().default([]),
  sort: integer("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const coupons = pgTable("coupons", {
  code: varchar("code", { length: 32 }).primaryKey(),
  percent: integer("percent").notNull(),
  active: boolean("active").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 16 }).notNull().unique(),
  username: varchar("username", { length: 32 }).notNull(),
  edition: varchar("edition", { length: 8 }).notNull(), // java | bedrock
  discord: varchar("discord", { length: 64 }),
  email: varchar("email", { length: 160 }),
  ownedRank: varchar("owned_rank", { length: 64 }),
  couponCode: varchar("coupon_code", { length: 32 }),
  subtotalCents: integer("subtotal_cents").notNull(),
  discountCents: integer("discount_cents").notNull().default(0),
  totalCents: integer("total_cents").notNull(),
  status: varchar("status", { length: 16 }).notNull().default("pending"), // pending | paid | delivered | cancelled
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productSlug: varchar("product_slug", { length: 64 }).notNull(),
  name: varchar("name", { length: 80 }).notNull(),
  unitPriceCents: integer("unit_price_cents").notNull(),
  upgradeCreditCents: integer("upgrade_credit_cents").notNull().default(0),
  qty: integer("qty").notNull(),
});
