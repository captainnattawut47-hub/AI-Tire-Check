# AI Tire Check

ระบบต้นแบบตรวจสภาพยางรถยนต์ด้วย AI (YOLO) พร้อมหน้าเว็บสำหรับมือถือ

## โครงสร้างโปรเจกต์

```
tire-project/
├── ai/                  ← ส่วน AI (Flask + โมเดล)
│   ├── app.py           ← API: /predict (ตรวจยาง), /dot (อ่านรหัส DOT)
│   ├── best_test.pt     ← โมเดล YOLO ที่เทรนแล้ว (ต้องอยู่โฟลเดอร์เดียวกับ app.py)
│   └── test.html        ← หน้าทดสอบ Flask แบบง่าย
├── web/                 ← ส่วนหน้าเว็บ
│   ├── index.html, script.js, style.css
│   ├── login.html, login.js, login.css
│   └── data/            ← ไฟล์ JSON จำลอง
├── requirements.txt
└── README.md
```

## วิธีรัน

1. ลงไลบรารี (ครั้งแรกครั้งเดียว ใช้ Python 3.10 หรือ 3.11):

   ```
   pip install -r requirements.txt
   ```

2. รัน Flask (เปิดค้างไว้ อย่าปิด Terminal):

   ```
   cd ai
   python app.py
   ```

   รอจนขึ้น `Running on http://127.0.0.1:5000`

3. เปิดหน้าเว็บ: คลิกขวา `web/index.html` ใน VS Code แล้วเลือก **Open with Live Server**

4. เลือกรูปยาง กดปุ่มวิเคราะห์ ระบบจะส่งรูปไป `http://localhost:5000/predict`

## รูปแบบ JSON ที่ /predict ส่งกลับ

```json
{
  "defects": [{"type": "...", "confidence": 0.87}],
  "dot": null,
  "safety_score": 72,
  "level": "yellow",
  "debug": []
}
```

- `level` เป็น `green` / `yellow` / `red` / `unknown`
- `unknown` = โมเดลไม่มั่นใจ (`safety_score` เป็น `null`) หน้าเว็บต้องไม่โชว์รายการ defect
- `dot` เป็น `null` ได้ จนกว่าจะอ่านรหัส DOT สำเร็จ
- `debug` ไว้ดูตอนทดสอบ ไม่ต้องแสดงบนหน้าเว็บจริง

## หมายเหตุ

- โมเดลปัจจุบันมี 3 คลาส: `NORMAL_Tyres`, `BAD_Tyres`, `BALD_Tyres` (ยังไม่มียางบวม/ตะปู)
- ถ้าหน้าเว็บขึ้น "เชื่อมต่อระบบ AI ไม่ได้" แปลว่า Flask ยังไม่ได้รัน
- ทดสอบบนมือถือ: เปลี่ยน `API_URL` ใน `web/script.js` เป็น IP ของเครื่องที่รัน Flask และให้ Flask รันแบบ `host="0.0.0.0"`
