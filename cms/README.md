# KAE CMS

หลังบ้านจัดการคอนเทนต์ (Next.js + Prisma + MySQL)

## ติดตั้งบนเครื่อง (Local)

```bash
cd cms
cp .env.example .env
# แก้ DATABASE_URL / NEXTAUTH_SECRET ใน .env

npm install
npm run db:setup
npm run dev
```

เปิด http://localhost:3000  
ล็อกอินค่าเริ่มต้น: `admin@kae.local` / `Admin@1234` (หรือค่าใน `.env`)

## ติดตั้งบนโฮสติ้ง (อัตโนมัติ)

1. สร้าง MySQL บนโฮสติ้ง (หรือปล่อยให้สคริปต์สร้าง DB ให้ถ้า user มีสิทธิ์)
2. อัปโหลดโปรเจกต์ / clone จาก Git
3. สร้างไฟล์ `cms/.env` จาก `.env.example` แล้วใส่ค่าจริง

```bash
cd cms
npm install
npm run db:setup    # สร้าง DB (ถ้าได้) + migrate + seed
npm run build
npm start
# หรือใช้: npm run hosting:start  (migrate แล้ว start)
```

คำสั่งสำคัญ:

| คำสั่ง | ความหมาย |
|--------|----------|
| `npm run db:setup` | ติดตั้งฐานข้อมูลอัตโนมัติครั้งแรก |
| `npm run db:deploy` | รัน migration อย่างเดียว (อัปเดตโครงสร้าง) |
| `npm run db:seed` | seed ข้อมูลเริ่มต้นซ้ำได้ (upsert) |
| `npm run hosting:start` | `migrate deploy` แล้ว `next start` |

## Environment ที่ต้องมี

- `DATABASE_URL` — เช่น `mysql://user:pass@127.0.0.1:3306/kae_cms`
- `NEXTAUTH_URL` — URL ของ CMS จริง เช่น `https://cms.example.com`
- `NEXTAUTH_SECRET` — สตริงสุ่มยาว

ตัวเลือก:

- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — บัญชีแอดมินตอน seed
- `ADMIN_RESET_PASSWORD=1` — ให้ seed รีเซ็ตรหัสแอดมิน (ใช้เฉพาะตอนจำเป็น)

## Feedback (ตรวจหลังบ้าน)

ล็อกอิน CMS แล้วกดปุ่ม **แจ้งแก้ไข** มุมขวาล่าง  
รายการอยู่ที่ `/feedback` และไฟล์ในโฟลเดอร์ `../feedback/`
