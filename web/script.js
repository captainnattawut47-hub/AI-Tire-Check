
// =====================================
// AI TIRE CHECK - FRONTEND JAVASCRIPT
// =====================================

// Flask API
const API_URL = "http://localhost:5000/predict";

// เลือก Element จาก HTML
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const scanButton = document.getElementById("scanButton");
const resultBox = document.getElementById("result");
const errorMessage = document.getElementById("errorMessage");
const previewPlaceholder = document.querySelector(".preview-placeholder");

let selectedFile = null;
let previewURL = null;


// =====================================
// 1. เลือกภาพและแสดง Preview
// =====================================

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) {
        selectedFile = null;
        scanButton.disabled = true;
        preview.style.display = "none";

        if (previewPlaceholder) {
            previewPlaceholder.style.display = "block";
        }

        return;
    }

    if (!file.type.startsWith("image/")) {
        showError("กรุณาเลือกไฟล์รูปภาพ");
        this.value = "";
        return;
    }

    selectedFile = file;

    // ล้าง URL ภาพเก่า
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    previewURL = URL.createObjectURL(file);

    preview.src = previewURL;
    preview.style.display = "block";

    // ซ่อนข้อความ Placeholder
    if (previewPlaceholder) {
        previewPlaceholder.style.display = "none";
    }

    scanButton.disabled = false;

    hideError();

    resultBox.innerHTML = `
        <div class="empty">
            <h3>พร้อมสแกนภาพ</h3>
            <p>กดปุ่มเริ่มสแกนยางรถยนต์</p>
        </div>
    `;
});


// =====================================
// 2. ปุ่มสแกนภาพด้วย Flask API
// =====================================

scanButton.addEventListener("click", async function () {

    if (!selectedFile) {
        showError("กรุณาเลือกรูปภาพก่อนสแกน");
        return;
    }

    hideError();

    scanButton.disabled = true;
    scanButton.textContent = "กำลังวิเคราะห์...";

    resultBox.innerHTML = `
        <div class="empty">
            <h3>กำลังประมวลผลภาพ</h3>
            <p>กรุณารอสักครู่...</p>
        </div>
    `;

    try {

        const formData = new FormData();

        formData.append("image", selectedFile);

        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("Flask API Error");
        }

        const data = await response.json();

        displayResult(data);

    } catch (error) {

        console.error("API Error:", error);

        showError("เชื่อมต่อระบบ AI ไม่ได้");

        resultBox.innerHTML = `
            <div class="empty">
                <h3>ไม่สามารถวิเคราะห์ภาพได้</h3>
                <p>กรุณาตรวจสอบการเชื่อมต่อระบบ AI</p>
            </div>
        `;

    } finally {

        scanButton.disabled = !selectedFile;
        scanButton.textContent = "🔍 เริ่มสแกนยาง";

    }

});


// =====================================
// 3. แสดงผล JSON ทั้ง Mock และ AI
// =====================================

function displayResult(data) {

    hideError();

    const level = String(data?.level || "unknown").toLowerCase();

    const settings = {
        green: {
            title: "ยางอยู่ในเกณฑ์ปกติ",
            message: "ไม่พบความเสียหายจากการตรวจสอบ",
            color: "green"
        },

        yellow: {
            title: "ควรตรวจสอบยางเพิ่มเติม",
            message: "พบสิ่งผิดปกติ ควรให้ผู้เชี่ยวชาญตรวจสอบ",
            color: "yellow"
        },

        red: {
            title: "พบความเสี่ยงสูง",
            message: "พบความเสียหาย ควรหยุดใช้ยางเส้นนี้จนกว่าจะได้รับการตรวจสอบ",
            color: "red"
        },

        unknown: {
            title: "ตรวจสอบไม่ชัดเจน",
            message: "ตรวจไม่ชัด ลองถ่ายใกล้ๆ อีกครั้ง",
            color: "unknown"
        }
    };

    const config = settings[level] || settings.unknown;

    // ตรวจสอบคะแนน
    const validScore =
        level !== "unknown" &&
        data.safety_score !== null &&
        data.safety_score !== undefined &&
        data.safety_score !== "" &&
        Number.isFinite(Number(data.safety_score));

    const scoreHTML = validScore
        ? `
            <div class="score">
                ${Number(data.safety_score)}/100
                <small>Safety Score</small>
            </div>
        `
        : "";

    // สร้างส่วน DOT เฉพาะเมื่อมีข้อมูล
    let dotHTML = "";

    if (data.dot && typeof data.dot === "object") {

        dotHTML = `
            <div class="info-card">
                <h3>DOT Week</h3>
                <p>${escapeHTML(data.dot.week ?? "-")}</p>
            </div>

            <div class="info-card">
                <h3>DOT Year</h3>
                <p>${escapeHTML(data.dot.year ?? "-")}</p>
            </div>

            <div class="info-card">
                <h3>อายุยาง</h3>
                <p>${escapeHTML(data.dot.age_years ?? "-")} ปี</p>
            </div>
        `;
    }

    // ตรวจสอบรายการความเสียหาย
    const defects = Array.isArray(data.defects)
        ? data.defects
        : [];

    let defectHTML = "";

    if (defects.length > 0) {

        defectHTML = `
            <div class="defects">
                <h3>รายละเอียดความเสียหาย</h3>

                ${defects.map(item => `
                    <div class="defect-item">
                        <strong>${escapeHTML(item.type ?? "ไม่ระบุประเภท")}</strong>
                        <span>
                            Confidence:
                            ${formatConfidence(item.confidence)}
                        </span>
                    </div>
                `).join("")}

            </div>
        `;
    }

    // แสดงผลทั้งหมด
    resultBox.innerHTML = `

        <div class="status ${config.color}">
            <h2>${level.toUpperCase()}</h2>
            <h3>${config.title}</h3>
            <p>${config.message}</p>
        </div>

        ${scoreHTML}

        <div class="info">

            ${dotHTML}

            <div class="info-card">
                <h3>จำนวนความเสียหาย</h3>
                <p>${defects.length} รายการ</p>
            </div>

        </div>

        ${defectHTML}

    `;
}


// =====================================
// 4. Mock Mode อ่าน JSON จำลอง
// =====================================

async function loadMock(fileName) {

    hideError();

    const mockData = {

        "fake_green.json": {
            defects: [],
            dot: {
                week: 12,
                year: 2025,
                age_years: 1.7
            },
            safety_score: 95,
            level: "green"
        },

        "fake_yellow.json": {
            defects: [
                {
                    type: "nail",
                    confidence: 0.87
                }
            ],
            dot: {
                week: 25,
                year: 2023,
                age_years: 3.2
            },
            safety_score: 72,
            level: "yellow"
        },

        "fake_red.json": {
            defects: [
                {
                    type: "bulge",
                    confidence: 0.91
                },
                {
                    type: "crack",
                    confidence: 0.78
                }
            ],
            dot: {
                week: 8,
                year: 2018,
                age_years: 8.8
            },
            safety_score: 28,
            level: "red"
        }

    };

    const data = mockData[fileName];

    if (!data) {
        showError("ไม่พบข้อมูลจำลองที่ต้องการ");
        return;
    }

    displayResult(data);
}


// =====================================
// 5. แสดงและซ่อนข้อความ Error
// =====================================

function showError(message) {

    errorMessage.textContent = message;
    errorMessage.style.display = "block";

}

function hideError() {

    errorMessage.textContent = "";
    errorMessage.style.display = "none";

}


// =====================================
// 6. ป้องกันข้อความจาก JSON แทรก HTML
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


// =====================================
// 7. จัดรูปแบบ Confidence
// =====================================

function formatConfidence(value) {

    if (value === null || value === undefined || value === "") {
        return "-";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "-";
    }

    return `${(number * 100).toFixed(0)}%`;

}


// =====================================
// 8. โหลดผลจำลอง GREEN เมื่อเปิดเว็บ
// =====================================

loadMock("fake_green.json");