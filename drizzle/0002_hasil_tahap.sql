CREATE TABLE "hasil_tahap" (
	"id" text PRIMARY KEY NOT NULL,
	"sesi_id" text NOT NULL,
	"tahap" text NOT NULL,
	"isi" text NOT NULL,
	"daftar_tiket" jsonb,
	"usang" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "hasil_tahap" ADD CONSTRAINT "hasil_tahap_sesi_id_sesi_penggalian_id_fk" FOREIGN KEY ("sesi_id") REFERENCES "public"."sesi_penggalian"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "hasil_tahap_sesi_tahap_idx" ON "hasil_tahap" USING btree ("sesi_id","tahap");