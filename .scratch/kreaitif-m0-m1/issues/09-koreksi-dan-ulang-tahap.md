# 09: Koreksi dan ulang tahap

**What to build:** Pengguna bisa mengedit Hasil Tahap (Glossary atau Spec) sebelum tahap berikutnya berjalan, atau menyuruh AI mengulang satu tahap tanpa mengulang seluruh sesi. Hasil Tahap sesudahnya ditandai usang dan harus dijalankan ulang sebelum Blueprint bisa diambil.

**Blocked by:** 08 (Pipeline tahap sampai Blueprint bisa disalin)

**Status:** done

- [x] `koreksiTahap(sesi, tahap, isiBaru)` menyimpan isi baru dan menandai semua Hasil Tahap sesudahnya sebagai usang
- [x] Tombol "Ulangi tahap ini" menjalankan ulang satu tahap dan menandai tahap sesudahnya sebagai usang
- [x] Blueprint tidak bisa diambil selama ada Hasil Tahap yang usang; antarmuka menampilkan tahap mana yang perlu dijalankan ulang
- [x] Tes: koreksi Spec membuat Hasil Tahap Tiket usang dan `ambilBlueprint` ditolak sampai tahap Tiket dijalankan ulang
