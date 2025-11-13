// Orange Net - Smart Login System
// Version: 2.0 - Production Ready

const CONFIG = {
    validCards: [
        { card: "2269727192", pin: "455427" },
        { card: "admin", pin: "12345" },
        { card: "1234567890", pin: "123456" },
        { card: "9876543210", pin: "654321" }
    ]
};

let currentTab = 0;
let cameraActive = false;
let videoStream = null;

// ============================================
// MESSAGING SYSTEM
// ============================================

function showMessage(text, type = "info") {
    const box = document.getElementById("msgBox");
    box.textContent = text;
    box.className = "msg-box msg-" + type;
    box.style.display = "block";

    if (type !== "loading") {
        setTimeout(() => {
            box.style.display = "none";
        }, 4000);
    }
}

// ============================================
// TAB SWITCHING
// ============================================

function setTab(index) {
    // Hide all tabs
    document.querySelectorAll(".tab-panel").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.remove("active"));

    // Show selected tab
    document.getElementById("tab-" + (index === 0 ? "manual" : "camera")).classList.add("active");
    document.querySelectorAll(".nav-tab")[index].classList.add("active");

    currentTab = index;

    // Start camera if switching to camera tab
    if (index === 1) {
        startCamera();
    } else {
        closeCamera();
    }
}

// ============================================
// MANUAL LOGIN
// ============================================

async function handleManualLogin(event) {
    event.preventDefault();

    const card = document.getElementById("cardInput").value.trim();
    const pin = document.getElementById("pinInput").value.trim();

    showMessage("جاري التحقق...", "loading");

    // Simulate delay for security
    await new Promise(r => setTimeout(r, 500));

    const found = CONFIG.validCards.find(c => c.card === card && c.pin === pin);

    if (found) {
        showMessage("✓ دخول ناجح! جاري الانتقال...", "success");
        setTimeout(() => {
            window.location.href = "success.html";
        }, 1200);
    } else {
        showMessage("❌ البطاقة أو الرقم السري غير صحيح", "error");
        document.getElementById("pinInput").value = "";
    }
}

// ============================================
// CAMERA FUNCTIONS
// ============================================

async function startCamera() {
    if (cameraActive) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment",
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            }
        });

        const video = document.getElementById("cameraFeed");
        video.srcObject = stream;
        videoStream = stream;
        cameraActive = true;

        // Wait for video to load
        video.onloadedmetadata = () => {
            performScan();
        };

    } catch (err) {
        showMessage("❌ لا يمكن فتح الكاميرا", "error");
        setTab(0);
    }
}

function closeCamera() {
    cameraActive = false;

    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }

    const video = document.getElementById("cameraFeed");
    if (video) {
        video.srcObject = null;
    }
}

async function performScan() {
    if (!cameraActive) return;

    const video = document.getElementById("cameraFeed");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        // Try OCR if available
        try {
            if (typeof Tesseract !== "undefined") {
                const result = await Tesseract.recognize(canvas, "eng+ara", {
                    logger: () => {}
                });

                const text = result.data.text;
                const numbers = text.match(/\d+/g) || [];

                if (numbers.length >= 2) {
                    const card = numbers[0];
                    const pin = numbers[1];

                    const found = CONFIG.validCards.find(c => c.card === card && c.pin === pin);

                    if (found) {
                        cameraActive = false;
                        showMessage("✓ تم التحقق بنجاح! جاري الانتقال...", "success");
                        setTimeout(() => {
                            window.location.href = "success.html";
                        }, 1200);
                        return;
                    }
                }
            }
        } catch (err) {
            // OCR not available or error
        }
    }

    if (cameraActive) {
        setTimeout(performScan, 1000);
    }
}

// Initialize
document.addEventListener("DOMContentLoaded", function() {
    console.log("✓ Orange Net Ready");
});
