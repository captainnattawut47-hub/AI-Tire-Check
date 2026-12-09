import io
import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from PIL import Image
from ultralytics import YOLO

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(BASE_DIR, "web")
MODEL_FILE = os.path.join(BASE_DIR, "best_test.pt")

app = Flask(__name__, static_folder=WEB_DIR, static_url_path="")
CORS(app)

model = YOLO(MODEL_FILE)
print("LOADED MODEL:", MODEL_FILE)
print("CLASSES:", model.names)

NAME_MAP = {
    "BAD_Tyres": "ยางชำรุด/รอยแตก",
    "BALD_Tyres": "ดอกยางตื้น/โล้น",
}
CONF_MIN = 0.10
DEFECT_MIN = 0.20
NORMAL_MIN = 0.20


@app.route("/")
def index():
    return send_from_directory(WEB_DIR, "index.html")


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "no image"}), 400

    file = request.files["image"]
    if not file.filename:
        return jsonify({"error": "empty filename"}), 400

    img = Image.open(io.BytesIO(file.read())).convert("RGB")
    result = model(img, conf=CONF_MIN)[0]

    defects = []
    raw = []
    normal_conf = 0.0

    for box in result.boxes:
        cls = result.names[int(box.cls)]
        conf = round(float(box.conf), 2)
        raw.append({"class": cls, "confidence": conf})

        if cls == "NORMAL_Tyres":
            normal_conf = max(normal_conf, conf)
        elif cls in NAME_MAP:
            defects.append({
                "type": NAME_MAP[cls],
                "class": cls,
                "confidence": conf,
            })

    print("DEBUG RAW:", raw)

    strong = [d for d in defects if d["confidence"] >= DEFECT_MIN]
    weak = [d for d in defects if d["confidence"] < DEFECT_MIN]

    if strong:
        worst = max(d["confidence"] for d in strong)
        score = max(100 - int(100 * worst) - 5 * (len(strong) - 1), 0)
        level = "green" if score >= 80 else "yellow" if score >= 50 else "red"
    elif weak:
        score, level = None, "unknown"
    elif normal_conf >= NORMAL_MIN:
        score, level = 95, "green"
    else:
        score, level = None, "unknown"

    return jsonify({
        "defects": defects,
        "dot": None,
        "safety_score": score,
        "level": level,
        "debug": raw,
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)