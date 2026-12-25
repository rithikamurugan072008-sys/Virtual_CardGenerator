import os
from urllib.parse import urlparse

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

MAX_BIO_LENGTH = 200


@app.route("/", methods=["GET"])
def index():
    """Render the main profile card generator page."""
    return render_template("index.html", max_bio_length=MAX_BIO_LENGTH)


@app.route("/profile", methods=["POST"])
def create_profile():
    """Validate submitted profile details and return structured JSON."""
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload. Please submit valid JSON data."}), 400

    raw_name = data.get("name")
    raw_bio = data.get("bio")
    raw_image_url = data.get("image_url")

    # Ensure all submitted fields are strings
    if not isinstance(raw_name, str):
        return jsonify({"error": "Name is required."}), 400
    if not isinstance(raw_bio, str):
        return jsonify({"error": "Bio is required."}), 400
    if not isinstance(raw_image_url, str):
        return jsonify({"error": "Image URL is required."}), 400

    # Trim leading and trailing whitespace
    name = raw_name.strip()
    bio = raw_bio.strip()
    image_url = raw_image_url.strip()

    # Validate Name
    if not name:
        return jsonify({"error": "Name is required and cannot be empty."}), 400

    # Validate Bio
    if not bio:
        return jsonify({"error": "Bio is required and cannot be empty."}), 400

    if len(bio) > MAX_BIO_LENGTH:
        return jsonify({"error": f"Bio must not exceed {MAX_BIO_LENGTH} characters."}), 400

    # Validate Image URL
    if not image_url:
        return jsonify({"error": "Image URL is required and cannot be empty."}), 400

    if not image_url.startswith("https://"):
        return jsonify({"error": "Image URL must start with https://"}), 400

    parsed_url = urlparse(image_url)
    if not parsed_url.netloc or any(ch.isspace() for ch in image_url):
        return jsonify({"error": "Please provide a valid HTTPS image URL."}), 400

    return jsonify(
        {
            "success": True,
            "profile": {
                "name": name,
                "bio": bio,
                "image_url": image_url,
            },
        }
    ), 200


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=debug_mode)
