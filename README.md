# ViệtNote

ห้องเรียนภาษาเวียดนามสำหรับผู้เรียนที่ใช้ภาษาลาว สร้างด้วย React Native Web, React และ Tailwind CSS v4 มีบทสนทนา 4 สถานการณ์ พร้อมบัตรคำศัพท์ ตัวอย่างการใช้ และการบันทึกคำไว้ทบทวนในเบราว์เซอร์

## เปิดบนเครื่อง

ใช้ Node.js 24 แล้วรันจากโฟลเดอร์ที่มี `package.json`

```sh
npm ci
npm run dev
```

เปิดที่อยู่ Local ที่แสดงในเทอร์มินัล หากต้องการตรวจรุ่นเผยแพร่ ให้ใช้ `npm run build` แล้วตามด้วย `npm run preview`

## เสียงภาษาเวียดนาม

ผู้ดูแลสามารถสร้างเสียง AI ด้วย OpenAI Text-to-Speech รุ่น `gpt-4o-mini-tts` โดยตั้ง `OPENAI_API_KEY` เป็นตัวแปรสภาพแวดล้อมของเครื่อง แล้วรัน `npm run audio` ก่อน build หรือก่อนเริ่ม dev server สคริปต์สร้างไฟล์ MP3 ใน `public/audio` และใช้ไฟล์เดิมซ้ำสำหรับข้อความและการตั้งค่าเสียงเดิม การสร้างเสียงมีค่าใช้บริการ API ส่วนการกดฟังบนเว็บจะเล่นไฟล์ที่สร้างไว้

เมื่อยังไม่มีไฟล์ MP3 เว็บจะใช้เสียงเวียดนามที่เบราว์เซอร์มีให้ ถ้าอุปกรณ์ไม่มีเสียงนี้ เว็บจะแจ้งที่ปุ่มฟัง ระบบแสดงแหล่งเสียงให้ผู้เรียนเห็นในบทสนทนาและบัตรคำศัพท์

## เผยแพร่บน GitHub Pages

1. ใช้โฟลเดอร์นี้เป็นรากของ GitHub repository โดยให้ `.github/workflows/pages.yml` อยู่ที่รากร่วมกับ `package.json`
2. ใน repository เปิด **Settings → Pages → Build and deployment → Source** แล้วเลือก **GitHub Actions**
3. สำหรับเสียง OpenAI ให้เพิ่ม repository secret ชื่อ `OPENAI_API_KEY` ที่ **Settings → Secrets and variables → Actions** เก็บคีย์ไว้ใน secret เท่านั้น
4. Push โค้ดไปยัง branch `main` หรือสั่ง **Actions → Publish ViệtNote → Run workflow** เมื่อ deploy ผ่าน ให้เปิดลิงก์จาก job **deploy**

แก้เนื้อหาที่ `src/lessons.js` การสร้างเสียงครั้งถัดไปจะเพิ่มไฟล์สำหรับข้อความใหม่ โดย workflow เก็บเสียงเดิมไว้ใน GitHub Actions cache
