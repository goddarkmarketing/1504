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

## ติดตั้งบนโฮสติ้ง (แนะนำ — ผ่านหน้าเว็บ)

1. สร้าง Database + User ใน Plesk (ห้ามใช้ root)
2. Deploy / อัปโค้ด แล้ว Start แอป Node.js (โฟลเดอร์ `cms`)
3. เปิดลิงก์ติดตั้ง:

```
https://โดเมนของคุณ/install
```

ตัวอย่าง: `https://kaewealthcenter.com/install`

4. กรอกค่า DB จาก Plesk + ตั้งรหัสแอดมิน → กด **ติดตั้งระบบ**
5. Restart แอป Node.js ใน Plesk หนึ่งครั้ง
6. เข้า `/login` ด้วยอีเมล/รหัสที่ตั้งไว้

> หลังติดตั้งสำเร็จ ระบบจะสร้างไฟล์ `.env` และ `.installed` ให้อัตโนมัติ

## ติดตั้งด้วยคำสั่ง (ทางเลือก)

```bash
cd cms
cp .env.example .env
# แก้ DATABASE_URL / NEXTAUTH_SECRET ใน .env

npm install
npm run db:setup
npm run build
npm start
```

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
