# Sesi Penggalian disimpan sebagai pohon keputusan, bukan riwayat chat

Status sebuah Sesi Penggalian adalah data terstruktur berisi daftar Keputusan, mana yang sudah terjawab, mana yang masih terbuka, dan apa saja prasyaratnya. Riwayat percakapan tidak menjadi sumber kebenaran. Dengan cara ini Kreaitif bisa menentukan kapan sesi selesai (tidak ada Keputusan terbuka), mengisi sisa Keputusan dengan rekomendasi saat batas Putaran tercapai, menyimpan jawaban yang dikirim saat offline, dan mengganti model AI di tengah sesi tanpa kehilangan konteks.

## Consequences

- Setiap Putaran yang dikembalikan AI wajib berupa structured output yang lolos validasi skema. Teks bebas ditolak lalu diminta ulang.
- Tahap Glossary, Spec, dan Tiket membaca pohon keputusan ini, bukan transkrip percakapan.
