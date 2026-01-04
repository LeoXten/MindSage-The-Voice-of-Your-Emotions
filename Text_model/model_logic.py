# ------------------------------
# Imports
# ------------------------------
import re
import pickle
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

# ------------------------------
# Text cleaning
# ------------------------------
def clean_text(text):
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", "", text)
    text = re.sub(r"[^a-z\s]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

# ------------------------------
# Load emotion models
# ------------------------------
with open("vectorizer.pkl", "rb") as f:
    vectorizer = pickle.load(f)

with open("emotion_model.pkl", "rb") as f:
    emotion_classifier = pickle.load(f)

# ------------------------------
# Load advice LLM
# ------------------------------
MODEL_NAME = "Qwen/Qwen2.5-0.5B-Instruct"

advice_tokenizer = AutoTokenizer.from_pretrained(
    MODEL_NAME, trust_remote_code=True
)

advice_model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float32,
    trust_remote_code=True
)
advice_model.eval()

# ------------------------------
# Advice generation
# ------------------------------
def get_advice(emotion, journal_entry):
    emotion = emotion.lower()

    if emotion in ["anger", "hate"]:
        role = "wise mentor"
        task = "acknowledge the anger as protective and suggest one safe physical release"
    elif emotion == "sadness":
        role = "compassionate counselor"
        task = "acknowledge emotional pain and gently suggest one tiny self-care action"
    elif emotion in ["happiness", "fun", "enthusiasm", "love", "relief"]:
        role = "supportive life coach"
        task = "affirm the positive feeling and encourage savoring the moment"
    elif emotion == "surprise":
        role = "calm guide"
        task = "reassure safety and suggest slowing the breath naturally"
    else:
        role = "supportive guide"
        task = "offer grounded, non-judgmental reflection"

    prompt = f"""
SYSTEM:
You are a {role}. Your task is to {task}.
Give short, calm advice in 1–2 complete sentences.

USER:
{journal_entry}

ASSISTANT:
"""

    inputs = advice_tokenizer(prompt, return_tensors="pt")

    with torch.no_grad():
        outputs = advice_model.generate(
            **inputs,
            max_new_tokens=120,
            do_sample=False,
            repetition_penalty=1.4,
            no_repeat_ngram_size=4
        )

    output = advice_tokenizer.decode(outputs[0], skip_special_tokens=True).strip()

    if "ASSISTANT:" in output:
        output = output.split("ASSISTANT:")[-1].strip()

    return output

# ------------------------------
# Main app logic
# ------------------------------
def get_emotion_and_advice_app(text):
    if not isinstance(text, str) or not text.strip():
        return {
            "predictions": [],
            "generated_advice": "Please write something so I can understand how you feel."
        }

    cleaned_text = clean_text(text)

    X = vectorizer.transform([cleaned_text])
    probs = emotion_classifier.predict_proba(X)[0]

    predictions = [
        {"label": lbl, "score": float(p)}
        for lbl, p in zip(emotion_classifier.classes_, probs)
    ]

    top_emotion = max(predictions, key=lambda x: x["score"])["label"]
    advice = get_advice(top_emotion, text)

    return {
        "predictions": predictions,
        "generated_advice": advice
    }