# Geo Moment Diary 📍📖 (TypeScript)

Aplikasi buku harian digital berbasis React Native (Expo + TypeScript) untuk menyimpan
momen penting dalam bentuk teks, foto, dan lokasi geografis — dibuat untuk memenuhi
soal UAS Pemrograman Perangkat Bergerak.

## Fitur

- ✅ CRUD lengkap (Create, Read, Update, Delete) untuk data catatan/momen
- ✅ Database lokal menggunakan **expo-sqlite**
- ✅ Ambil foto langsung dari kamera perangkat (**expo-image-picker**)
- ✅ Preview foto pada form sebelum disimpan
- ✅ Deteksi otomatis koordinat GPS saat membuka form "Tambah Momen" (**expo-location**)
- ✅ Menampilkan lokasi di peta (**react-native-maps**)
- ✅ 3 halaman utama: Halaman Utama (list), Halaman Detail, dan Form Input
- ✅ Runtime permission handling untuk Kamera dan Lokasi
- ✅ Ditulis penuh dengan **TypeScript** (tipe untuk data, navigasi, dan props)

## Struktur Proyek

```
GeoMomentDiary/
├── App.tsx                        # Entry point, inisialisasi database
├── app.json                       # Konfigurasi Expo + permissions
├── babel.config.js
├── tsconfig.json                  # Konfigurasi TypeScript
├── expo-env.d.ts
├── package.json
└── src/
    ├── types/
    │   └── index.ts                # Tipe Moment, MomentInput, RootStackParamList
    ├── database/
    │   └── db.ts                   # Semua fungsi CRUD SQLite (Model)
    ├── navigation/
    │   └── AppNavigator.tsx        # Stack navigator 3 halaman (typed)
    └── screens/
        ├── HomeScreen.tsx          # Halaman Utama (List/FlatList)
        ├── DetailScreen.tsx        # Halaman Detail (teks, foto, peta)
        └── FormScreen.tsx          # Form Input (kamera, GPS, simpan)
```

Arsitektur mengikuti pola sederhana **MVVM-ish**: `db.ts` berperan sebagai layer Model
(akses data + tipe kuat lewat generic `getAllAsync<Moment>`), setiap file di `screens/`
berperan sebagai View sekaligus ViewModel (state & logic lokal menggunakan React Hooks
dengan tipe eksplisit), dan `src/types/index.ts` menjadi sumber kebenaran tunggal untuk
bentuk data serta parameter navigasi (`RootStackParamList`) agar setiap `navigation.navigate()`
type-safe.

## Cara Menjalankan di Expo Go

1. **Install Node.js** (LTS) jika belum ada.
2. Install Expo CLI (opsional, bisa juga pakai `npx`):
   ```bash
   npm install -g expo-cli
   ```
3. Masuk ke folder proyek lalu install dependency:
   ```bash
   cd GeoMomentDiary
   npm install
   ```
4. Jalankan project:
   ```bash
   npx expo start
   ```
5. Buka aplikasi **Expo Go** di HP Android/iOS kamu, lalu **scan QR code**
   yang muncul di terminal/browser.
6. Pastikan HP dan komputer berada dalam **jaringan WiFi yang sama**.

> **Catatan tentang react-native-maps di Expo Go:**
> `react-native-maps` sudah didukung secara native oleh Expo Go untuk Android
> (memakai Google Maps) maupun iOS (Apple Maps), jadi tidak perlu development build
> khusus untuk keperluan demo/ujian ini.

> **Catatan TypeScript:** saat pertama kali `npx expo start` dijalankan, Expo CLI akan
> otomatis melengkapi/menimpa `expo-env.d.ts` — ini normal dan aman.

## Izin (Permissions)

Saat pertama kali membuka form "Tambah Momen" dan menekan tombol kamera, aplikasi
akan meminta izin **Lokasi** dan **Kamera** secara runtime. Pastikan menekan **Izinkan**
agar fitur GPS dan kamera berfungsi.

## Build APK (opsional, untuk pengumpulan tugas)

Jika membutuhkan file APK selain menjalankan lewat Expo Go:
```bash
npx eas build -p android --profile preview
```
(memerlukan akun Expo/EAS gratis)

## Kriteria Penilaian yang Dipenuhi

| Komponen | Implementasi |
|---|---|
| CRUD Database | `src/database/db.ts` — SQLite lokal (expo-sqlite), tipe `Moment`/`MomentInput` |
| Kamera & Gambar | `expo-image-picker`, preview di `FormScreen.tsx` |
| GPS/LBS | `expo-location`, auto-detect di `FormScreen.tsx`, ditampilkan di `DetailScreen.tsx` |
| UI/UX & Navigasi | 3 halaman via `@react-navigation/native-stack`, typed dengan `RootStackParamList` |
| Permission & Error Handling | Runtime permission check + `Alert` di setiap fitur sensitif |
