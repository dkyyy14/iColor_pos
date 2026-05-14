# iCOLOR - Sistem Kasir & Service Management

Sistem Informasi Administrasi dan Kasir Layanan Service untuk **iCOLOR**. Dibangun menggunakan Next.js (App Router), Tailwind CSS v4, dan Supabase.

## 🚀 Fitur Utama
- **Autentikasi Aman:** Login & Proteksi Rute menggunakan Supabase Auth.
- **Manajemen Pelanggan:** Pendataan pelanggan dengan mudah.
- **Manajemen Service:** Lacak status perbaikan perangkat (Masuk, Dicek, Menunggu Sparepart, Dalam Perbaikan, Selesai, dsb).
- **Transaksi & Kasir:** Proses pembayaran (DP, Lunas) dan pencetakan nota/invoice.
- **Dashboard Analitik:** Statistik real-time, grafik pendapatan (Area Chart), dan aktivitas service (Bar Chart) menggunakan Recharts.
- **UI/UX Modern:** Desain antarmuka monokrom elegan yang responsif dengan *Glassmorphism*.

## 🛠️ Tech Stack
- **Framework:** Next.js 16 (Turbopack)
- **Styling:** Tailwind CSS v4
- **Komponen UI:** Shadcn UI (Lucide React, Radix UI)
- **Database & Auth:** Supabase (PostgreSQL)
- **Chart:** Recharts

## 📦 Menjalankan Proyek Secara Lokal

1. **Clone repository:**
   ```bash
   git clone https://github.com/username/icolor-pos.git
   cd icolor-pos
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup Environment Variables:**
   Buat file `.env.local` dan masukkan kunci dari Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```

Buka [http://localhost:3000](http://localhost:3000) pada browser Anda.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
