# 04: Ide menjadi Putaran pertama

**What to build:** Pengguna yang sudah login mengetik Ide dengan bahasa sehari-hari dan memilih AI app builder sebagai Target Eksekusi. Mode Awam terpilih secara otomatis. Kreaitif lalu menampilkan Putaran pertama: pertanyaan bernomor, masing-masing dengan alasan singkat, opsi, dan satu jawaban rekomendasi. Ini tracer bullet pertama yang melewati semua lapisan Mesin Penggalian.

**Blocked by:** 02 (Login Google dan magic link)

**Status:** ready-for-agent

- [ ] Kolom Ide menampilkan contoh Ide yang baik dan peringatan agar tidak memasukkan data pribadi siswa
- [ ] Pilihan Target Eksekusi (app builder): Claude, Google AI Studio, Lovable
- [ ] Mesin Penggalian menyediakan `mulaiSesi(pengguna, ide, mode, targetEksekusi)` yang membuat Sesi Penggalian dan Pohon Keputusan, lalu mengembalikan Putaran pertama
- [ ] Pohon Keputusan disimpan terstruktur (ADR-0002). Setiap Keputusan berisi id, judul, pertanyaan, alasan, opsi, rekomendasi, prasyarat, status, jawaban, dan nomor Putaran
- [ ] Putaran = semua Keputusan `terbuka` yang semua prasyaratnya sudah `terjawab`
- [ ] Port Model memanggil OpenRouter lewat Vercel AI SDK dengan structured output, memvalidasi hasil dengan Zod, meminta ulang sekali kalau tidak valid, lalu gagal dengan pesan yang jelas
- [ ] Model per tahap dibaca dari konfigurasi environment
- [ ] Setiap panggilan AI mencatat Pemakaian: pengguna, sesi, tahap, model, token masuk dan keluar, biaya, dan waktu
- [ ] Prompt tahap Penggalian (Mode Awam, Bahasa Indonesia) diadaptasi dari skill `grilling`
- [ ] Indikator "AI sedang menyusun pertanyaan" tampil selama menunggu
- [ ] Tes lewat antarmuka Mesin Penggalian dengan Port Model palsu: sesi baru menghasilkan Putaran yang hanya berisi Keputusan tanpa prasyarat terbuka; output tidak valid diminta ulang sekali lalu gagal
