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

เว็บมีไฟล์ MP3 ใน `public/lesson-audio` สำหรับทุกประโยคและคำศัพท์ของบทเรียนทั้ง 4 บท ผู้เรียนกดฟังได้แม้เครื่องไม่มีเสียงอ่านภาษาเวียดนาม ไฟล์เหล่านี้สร้างด้วย [Piper เสียง vi_VN-vais1000-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/vi/vi_VN/vais1000/medium/MODEL_CARD) จากชุดข้อมูล [VAIS 1000](https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus) ที่เผยแพร่ภายใต้ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

เมื่อแก้เนื้อหาบทเรียน สามารถสร้างชุดเสียงใหม่ด้วย Python ที่ติดตั้ง `piper-tts==1.9.0` และ FFmpeg โดยวางไฟล์โมเดลและไฟล์ `.onnx.json` คู่กัน แล้วรัน `python scripts/bundle-audio.py path/to/vi_VN-vais1000-medium.onnx` จากนั้น commit โฟลเดอร์เสียงพร้อมเนื้อหาบทเรียน

ผู้ดูแลสามารถสร้างเสียง AI ด้วย OpenAI Text-to-Speech รุ่น `gpt-4o-mini-tts` โดยตั้ง `OPENAI_API_KEY` เป็นตัวแปรสภาพแวดล้อมของเครื่อง แล้วรัน `npm run audio` ก่อน build หรือก่อนเริ่ม dev server สคริปต์สร้างไฟล์ MP3 ใน `public/audio` และใช้ไฟล์เดิมซ้ำสำหรับข้อความและการตั้งค่าเสียงเดิม การสร้างเสียงมีค่าใช้บริการ API ส่วนการกดฟังบนเว็บจะเล่นไฟล์ที่สร้างไว้

เว็บเลือกไฟล์ OpenAI เมื่อมีไฟล์ของข้อความนั้น จากนั้นใช้ไฟล์เสียงที่มากับบทเรียน สำหรับข้อความใหม่ที่ยังไม่มีไฟล์ทั้งสองแบบ เว็บจะลองใช้เสียงเวียดนามจากอุปกรณ์

## เผยแพร่บน GitHub Pages

1. ใช้โฟลเดอร์นี้เป็นรากของ GitHub repository โดยให้ `.github/workflows/pages.yml` อยู่ที่รากร่วมกับ `package.json`
2. ใน repository เปิด **Settings → Pages → Build and deployment → Source** แล้วเลือก **GitHub Actions**
3. สำหรับเสียง OpenAI ให้เพิ่ม repository secret ชื่อ `OPENAI_API_KEY` ที่ **Settings → Secrets and variables → Actions** เก็บคีย์ไว้ใน secret เท่านั้น
4. Push โค้ดไปยัง branch `main` หรือสั่ง **Actions → Publish ViệtNote → Run workflow** เมื่อ deploy ผ่าน ให้เปิดลิงก์จาก job **deploy**

แก้เนื้อหาที่ `src/lessons.js` การสร้างเสียงครั้งถัดไปจะเพิ่มไฟล์สำหรับข้อความใหม่ โดย workflow เก็บเสียงเดิมไว้ใน GitHub Actions cache
