import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { PohonKeputusan } from "@/penggalian/pohon";

// ---------------------------------------------------------------------------
// Login (Better Auth, ADR-0003). Nama kolom mengikuti skema bawaan Better Auth;
// jangan diubah tanpa memperbarui konfigurasinya.
// ---------------------------------------------------------------------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// ---------------------------------------------------------------------------
// Sesi Penggalian (lihat GLOSSARY.md dan ADR-0002)
// ---------------------------------------------------------------------------

export const sesiPenggalian = pgTable(
  "sesi_penggalian",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ide: text("ide").notNull(),
    mode: text("mode", { enum: ["awam", "developer"] }).notNull(),
    targetEksekusi: text("target_eksekusi").notNull(),
    status: text("status", {
      enum: ["penggalian", "glossary", "spec", "tiket", "selesai"],
    })
      .notNull()
      .default("penggalian"),
    /** Pohon Keputusan: sumber kebenaran sesi (ADR-0002). */
    pohon: jsonb("pohon").$type<PohonKeputusan>().notNull(),
    putaranTerakhir: integer("putaran_terakhir").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("sesi_penggalian_user_id_idx").on(t.userId)],
);

/** Catatan setiap panggilan AI. Tetap disimpan walau sesinya dihapus. */
export const pemakaian = pgTable(
  "pemakaian",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    sesiId: text("sesi_id").references(() => sesiPenggalian.id, { onDelete: "set null" }),
    tahap: text("tahap").notNull(),
    model: text("model").notNull(),
    tokenMasuk: integer("token_masuk").notNull(),
    tokenKeluar: integer("token_keluar").notNull(),
    /** Biaya dalam dolar AS menurut OpenRouter; 0 kalau tidak dilaporkan. */
    biaya: doublePrecision("biaya").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("pemakaian_user_id_created_at_idx").on(t.userId, t.createdAt)],
);
