from datetime import datetime
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from model_logic import get_emotion_and_advice_app

app = Flask(__name__)
CORS(app)

# ------------------------------
# Routes
# ------------------------------
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/analyze", methods=["POST", "OPTIONS"])
def analyze():
    if request.method == 'OPTIONS':
        # Handle preflight requests
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response
    
    data = request.get_json()

    if not data or "text" not in data:
        return jsonify({"error": "Text required"}), 400

    result = get_emotion_and_advice_app(data["text"])
    
    # Get all emotions with percentages
    emotion_percentages = []
    total_score = sum(p["score"] for p in result["predictions"])
    
    for prediction in result["predictions"]:
        percentage = (prediction["score"] / total_score * 100) if total_score > 0 else 0
        emotion_percentages.append({
            "emotion": prediction["label"],
            "percentage": round(percentage, 1),
            "score": float(prediction["score"])
        })
    
    # Sort by percentage (descending)
    emotion_percentages.sort(key=lambda x: x["percentage"], reverse=True)
    
    # Get top emotion
    if emotion_percentages:
        top_emotion = emotion_percentages[0]["emotion"]
    else:
        top_emotion = "neutral"
    
    # Return format with all emotions
    response = jsonify({
        "success": True,
        "top_emotion": top_emotion,
        "emotions": emotion_percentages,
        "generated_advice": result["generated_advice"]
    })
    
    # Add CORS headers
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

# Health check endpoint
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "message": "ML Emotion Analysis Server is running",
        "timestamp": datetime.now().isoformat()
    })

# ------------------------------
# Run
# ------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)