import { getAuth } from "@/lib/auth";

// Instance login dibuat saat request pertama, bukan saat build, karena butuh DATABASE_URL.
export const GET = (req: Request) => getAuth().handler(req);
export const POST = (req: Request) => getAuth().handler(req);
