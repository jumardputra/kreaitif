# 04: Ide menjadi Putaran pertama

**What to build:** Pengguna yang sudah login mengetik Ide dengan bahasa sehari-hari dan memilih AI app builder sebagai Target Eksekusi. Mode Awam terpilih secara otomatis. Kreaitif lalu menampilkan Putaran pertama: pertanyaan bernomor, masing-masing dengan alasan singkat, opsi, dan satu jawaban rekomendasi. Ini tracer bullet pertama yang melewati semua lapisan Mesin Penggalian.

**Blocked by:** 02 (Login Google dan magic link)

**Status:** done

- [x] Kolom Ide menampilkan contoh Ide yang baik dan peringatan agar tidak memasukkan data pribadi siswa
- [x] Pilihan Target Eksekusi (app builder): Claude, Google AI Studio, Lovable
- [x] Mesin Penggalian menyediakan `mulaiSesi(pengguna, ide, mode, targetEksekusi)` yang membuat Sesi Penggalian dan Pohon Keputusan, lalu mengembalikan Putaran pertama
- [x] Pohon Keputusan disimpan terstruktur (ADR-0002). Setiap Keputusan berisi id, judul, pertanyaan, alasan, opsi, rekomendasi, prasyarat, status, jawaban, dan nomor Putaran
- [x] Putaran = semua Keputusan `terbuka` yang semua prasyaratnya sudah `terjawab`
- [x] Port Model memanggil OpenRouter lewat Vercel AI SDK dengan structured output, memvalidasi hasil dengan Zod, meminta ulang sekali kalau tidak valid, lalu gagal dengan pesan yang jelas
- [x] Model per tahap dibaca dari konfigurasi environment
- [x] Setiap panggilan AI mencatat Pemakaian: pengguna, sesi, tahap, model, token masuk dan keluar, biaya, dan waktu
- [x] Prompt tahap Penggalian (Mode Awam, Bahasa Indonesia) diadaptasi dari skill `grilling`
- [x] Indikator "AI sedang menyusun pertanyaan" tampil selama menunggu
- [x] Tes lewat antarmuka Mesin Penggalian dengan Port Model palsu: sesi baru menghasilkan Putaran yang hanya berisi Keputusan tanpa prasyarat terbuka; output tidak valid diminta ulang sekali lalu gagal
