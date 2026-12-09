
// =====================================
// AI TIRE CHECK - LOGIN JAVASCRIPT
// DEMO ONLY - NO DATABASE
// =====================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

const formTitle = document.getElementById("formTitle");
const formDescription = document.getElementById("formDescription");
const formMessage = document.getElementById("formMessage");


// =====================================
// 1. แสดงหน้า REGISTER
// =====================================

showRegister.addEventListener("click", function () {

    loginForm.hidden = true;
    registerForm.hidden = false;

    formTitle.textContent = "สมัครสมาชิก";
    formDescription.textContent =
        "สร้างบัญชีเพื่อเริ่มใช้งาน AI Tire Check";

    formMessage.hidden = true;

});


// =====================================
// 2. แสดงหน้า LOGIN
// =====================================

showLogin.addEventListener("click", function () {

    registerForm.hidden = true;
    loginForm.hidden = false;

    formTitle.textContent = "ยินดีต้อนรับกลับมา";
    formDescription.textContent =
        "เข้าสู่ระบบเพื่อใช้งานระบบตรวจสอบยางรถยนต์";

    formMessage.hidden = true;

});


// =====================================
// 3. ทดลองสมัครสมาชิก
// =====================================

registerForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        showMessage("รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง", "error");
        return;
    }

    showMessage(
        "สมัครสมาชิกตัวอย่างสำเร็จ! ระบบยังไม่ได้บันทึกข้อมูลจริง"
    );

});


// =====================================
// 4. ทดลองเข้าสู่ระบบ
// =====================================

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    showMessage(
        "ระบบ Login ยังเป็นโหมดทดลอง"
    );

});


// =====================================
// 5. แสดงข้อความ
// =====================================

function showMessage(message, type = "info") {

    formMessage.textContent = message;
    formMessage.className = "form-message";
    formMessage.classList.add(type);
    formMessage.hidden = false;

}

// =====================================
// แสดง / ซ่อน รหัสผ่าน
// =====================================


// =====================================
// แสดง / ซ่อน รหัสผ่าน
// =====================================

// =====================================
// แสดง / ซ่อน รหัสผ่าน ด้วย SVG
// =====================================

document.querySelectorAll(".toggle-password").forEach(button => {

    button.addEventListener("click", function () {

        const targetId = this.dataset.target;
        const passwordInput = document.getElementById(targetId);

        if (!passwordInput) return;

        if (passwordInput.type === "password") {

            // แสดงรหัสผ่าน
            passwordInput.type = "text";

            // รูปตาขีดทับ
            this.innerHTML = `
                <svg viewBox="0 0 24 24" width="21" height="21"
                    fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round"
                    stroke-linejoin="round">
                    <path d="M3 3L21 21"/>
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5
                        c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8"/>
                    <path d="M6.2 6.2C3.9 7.7 2 12 2 12
                        s3.5 7 10 7a10 10 0 0 0 4-.8"/>
                </svg>
            `;

        } else {

            // ซ่อนรหัสผ่าน
            passwordInput.type = "password";

            // รูปตาปกติ
            this.innerHTML = `
                <svg viewBox="0 0 24 24" width="21" height="21"
                    fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round"
                    stroke-linejoin="round">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
                    <circle cx="12" cy="12" r="3"/>
                </svg>
            `;

        }

    });

});


