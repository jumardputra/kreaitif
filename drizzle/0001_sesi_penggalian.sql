CREATE TABLE "pemakaian" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"sesi_id" text,
	"tahap" text NOT NULL,
	"model" text NOT NULL,
	"token_masuk" integer NOT NULL,
	"token_keluar" integer NOT NULL,
	"biaya" double precision NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sesi_penggalian" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"ide" text NOT NULL,
	"mode" text NOT NULL,
	"target_eksekusi" text NOT NULL,
	"status" text DEFAULT 'penggalian' NOT NULL,
	"pohon" jsonb NOT NULL,
	"putaran_terakhir" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pemakaian" ADD CONSTRAINT "pemakaian_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pemakaian" ADD CONSTRAINT "pemakaian_sesi_id_sesi_penggalian_id_fk" FOREIGN KEY ("sesi_id") REFERENCES "public"."sesi_penggalian"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesi_penggalian" ADD CONSTRAINT "sesi_penggalian_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pemakaian_user_id_created_at_idx" ON "pemakaian" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "sesi_penggalian_user_id_idx" ON "sesi_penggalian" USING btree ("user_id");