import nodemailer from "nodemailer";

/**
 * Mengirim tautan masuk (magic link) ke email Pengguna.
 * Tanpa EMAIL_SERVER, tautan hanya ditulis ke log server: cukup untuk pengembangan lokal,
 * dan ditolak di produksi supaya Pengguna tidak menunggu email yang tidak pernah terkirim.
 */
export async function kirimTautanMasuk({ email, url }: { email: string; url: string }) {
  const server = process.env.EMAIL_SERVER;

  if (!server) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("EMAIL_SERVER belum diatur, tautan masuk tidak bisa dikirim.");
    }
    console.info(`\n[Kreaitif] Tautan masuk untuk ${email}:\n${url}\n`);
    return;
  }

  await nodemailer.createTransport(server).sendMail({
    from: process.env.EMAIL_FROM ?? "Kreaitif <no-reply@localhost>",
    to: email,
    subject: "Tautan masuk ke Kreaitif",
    text: `Klik tautan berikut untuk masuk ke Kreaitif:\n\n${url}\n\nTautan berlaku 15 menit. Abaikan email ini kalau Anda tidak meminta masuk.`,
    html: `<p>Klik tombol berikut untuk masuk ke Kreaitif:</p>
<p><a href="${url}" style="display:inline-block;padding:10px 16px;background:#1f4d3a;color:#fbfaf6;border-radius:6px;text-decoration:none">Masuk ke Kreaitif</a></p>
<p style="color:#5c625e">Tautan berlaku 15 menit. Abaikan email ini kalau Anda tidak meminta masuk.</p>`,
  });
}
