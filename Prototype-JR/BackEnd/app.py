from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Allow React frontend to talk to Flask

# In-memory "database" of notes
notes = [
    {"id": 1, "title": "Welcome!", "body": "This note came from the Flask backend.", "created_at": "2026-05-21T10:00:00"},
    {"id": 2, "title": "Full Stack", "body": "React handles the UI, Flask handles the data.", "created_at": "2026-05-21T10:05:00"},
]
next_id = 3


# ── Routes ──────────────────────────────────────────────────────────────────

@app.route("/api/health")
def health():
    """Simple health-check endpoint."""
    return jsonify({"status": "ok", "timestamp": datetime.utcnow().isoformat()})


@app.route("/api/notes", methods=["GET"])
def get_notes():
    """Return all notes."""
    return jsonify(notes)


@app.route("/api/notes", methods=["POST"])
def create_note():
    """Create a new note."""
    global next_id
    data = request.get_json()

    if not data or not data.get("title") or not data.get("body"):
        return jsonify({"error": "title and body are required"}), 400

    note = {
        "id": next_id,
        "title": data["title"].strip(),
        "body": data["body"].strip(),
        "created_at": datetime.utcnow().isoformat(),
    }
    notes.append(note)
    next_id += 1
    return jsonify(note), 201


@app.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    """Delete a note by id."""
    global notes
    original_len = len(notes)
    notes = [n for n in notes if n["id"] != note_id]
    if len(notes) == original_len:
        return jsonify({"error": "note not found"}), 404
    return jsonify({"deleted": note_id})


# ── Run ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    app.run(debug=True, port=5000)
