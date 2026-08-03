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

> สำคัญ: เว็บหลัก `kaewealthcenter.com` เป็นไฟล์ HTML สแตติก  
> หน้า `/install` อยู่ในแอป CMS (Next.js) ต้องรันด้วย **Node.js**  
> แนะนำสร้าง subdomain เช่น `cms.kaewealthcenter.com` แล้วชี้ไปโฟลเดอร์ `cms`

### ตั้งค่าใน Plesk

1. สร้าง subdomain เช่น `cms.kaewealthcenter.com`
2. ถ้า Git ดึงทั้ง repo ลง `httpdocs/cms` จะได้โครงสร้าง `httpdocs/cms/cms/` (แอป Next อยู่ชั้นใน)
3. เปิด **Node.js** บน subdomain นั้น (เลือกอย่างใดอย่างหนึ่ง):

   **แบบ A — Application Root = ราก repo (แนะนำถ้า deploy ทั้ง monorepo)**  
   - Application Root → `httpdocs/cms`  
   - Application Startup File → `start.js` (ไฟล์ที่ราก repo จะส่งต่อไป `cms/start.js`)  
   - Document Root → `httpdocs/cms/cms/.next/static` (หลัง build)
   - ไฟล์อัปโหลดเสิร์ฟผ่าน `/api/uploads/...` (ไม่พึ่ง Document Root)  
   - Mode → production  
   - จากนั้น **NPM install** → **Run script → `build`** (สคริปต์ที่รากจะรันในโฟลเดอร์ `cms`)

   **แบบ B — Application Root ชี้ตรงเข้าโฟลเดอร์แอป**  
   - Application Root → `httpdocs/cms/cms`  
   - Application Startup File → `start.js`  
   - Document Root → `httpdocs/cms/cms/.next/static`  
   - Mode → production  
   - จากนั้น **NPM install** → **Run script → `build`**
4. สร้าง Database + User ใน Plesk (ห้ามใช้ root)
5. Enable / Restart Node.js
6. เปิดลิงก์ติดตั้งบน **โดเมนของ CMS** (ไม่ใช่เว็บหลัก):

```
https://cms.kaewealthcenter.com/install
```

7. กรอกค่า DB จาก Plesk + ตั้งรหัสแอดมิน → กด **ติดตั้งระบบ**
8. Restart แอป Node.js อีกครั้ง
9. เข้า `/login` ด้วยอีเมล/รหัสที่ตั้งไว้

> หลังติดตั้งสำเร็จ ระบบจะสร้างไฟล์ `.env` และ `.installed` ให้อัตโนมัติ  
> อย่าเปิด `https://kaewealthcenter.com/install` — จะได้ 404 เพราะโดเมนหลักไม่รัน Next.js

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
