# AFT35 National Portal — วิทยาลัยเทคนิคเชียงใหม่ (Next.js + PostgreSQL + Prisma)

เว็บพอร์ทัลประชาสัมพันธ์และการจัดการแข่งขันทักษะวิชาชีพ อวท. ระดับชาติ ครั้งที่ 35 (8 - 12 กุมภาพันธ์ 2570 ณ จังหวัดเชียงใหม่) โดย **วิทยาลัยเทคนิคเชียงใหม่** · งานศูนย์ดิจิทัลและสื่อสารองค์กร

สร้างด้วย **Next.js 15 (App Router + TypeScript)**, **Tailwind CSS v4**, **Prisma ORM**, **PostgreSQL** และ **SheetJS (`xlsx`)**

## โครงสร้างหลัก
- **หน้าสาธารณะ**: `/`, `/news`, `/news/[id]`, `/schedule`, `/competitions`, `/venues`, `/documents`, `/accommodation`, `/gallery`, `/gallery/[id]`, `/contact`, `/info/[slug]`
- **ระบบหลังบ้าน (Admin CRUD + Excel Import/Export)**:
  - `/admin/login` — เข้าสู่ระบบผู้ดูแล
  - `/admin` — ภาพรวมระบบ
  - `/admin/import` — นำเข้า/ส่งออกข้อมูลสนามและรายการแข่งขันจากไฟล์ Excel (`.xlsx` / `.xls`)
  - `/admin/competitions`, `/admin/venues`, `/admin/schedule`, `/admin/news`, `/admin/accommodation`, `/admin/documents`, `/admin/pages`, `/admin/messages`

## ขั้นตอนการรันใช้งานบนเครื่อง
1. คัดลอก `.env.example` เป็น `.env` และปรับค่าตามต้องการ
2. เปิดฐานข้อมูล PostgreSQL ด้วย Docker:
   ```bash
   docker compose up -d
   ```
3. สร้าง Prisma Client, Push Schema และ Seed ข้อมูล:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
4. รันเซิร์ฟเวอร์พัฒนา หรือ Build สำหรับ Production:
   ```bash
   npm run dev
   # หรือสำหรับ production:
   npm run build
   npm run start
   ```
   เปิดเว็บได้ที่ `http://localhost:3000` และเข้าสู่ระบบ Admin ได้ที่ `http://localhost:3000/admin/login`
   - Email: `admin@aft35-national.local` (หรือ `admin@aft38-north.local`)
   - Password: `Admin@1234` (กรุณาเปลี่ยนก่อนขึ้น Production)
