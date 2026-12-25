# User Profile Card Generator

A full-stack web application built with **Python Flask**, **HTML5**, **CSS3**, and **Vanilla JavaScript**. Users enter their name, bio, and HTTPS image URL, submit the form asynchronously via the Fetch API as JSON, and receive a dynamically rendered profile card built strictly from the server's validated JSON response.

## Features

- **Real Client-Server Architecture**: Form submissions send JSON to `POST /profile` via `fetch()` without reloading the page.
- **Server-Side Validation**: All required checks, whitespace trimming, bio length limit (`200` characters), and `https://` URL validation happen on the Flask backend.
- **Safe Text Rendering (XSS Protection)**: Profile card elements are constructed using `document.createElement()` and `textContent` rather than `innerHTML`.
- **Live Bio Character Counter**: Displays `0 / 200` and visually highlights when approaching or exceeding the limit.
- **Clear Error Feedback**: HTTP `400` JSON errors from Flask are displayed clearly in an accessible alert banner.
- **Image Fallback Handling**: If a valid `https://` URL fails to load, the card gracefully falls back to user initials.
- **Responsive Modern UI**: Clean two-column layout on desktop with custom SVG illustrations, vibrant ambient gradients, selectable card cover themes (`Aurora`, `Sunset`, `Ocean`, `Cosmic`), and one-click sample HTTPS avatar chips that stack smoothly on mobile and tablet screens.

## Tech Stack

- **Backend**: Python 3, Flask
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (Fetch API)
- **Data Format**: JSON

No frontend frameworks (React, Angular, Vue, Bootstrap, etc.) are used.

## Project Structure

```text
user-profile-card-generator/
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
├── templates/
│   └── index.html
└── static/
    ├── style.css
    ├── script.js
    └── images/
        ├── hero-art.svg
        ├── empty-preview.svg
        ├── cover-aurora.svg
        ├── cover-sunset.svg
        ├── cover-ocean.svg
        └── cover-cosmic.svg
```

## Getting Started

### Prerequisites

- Python 3.8 or higher
- `pip`

### Installation & Run

1. Clone the repository:

   ```bash
   git clone https://github.com/rithikamurugan072008-sys/Virtual_CardGenerator.git
   cd Virtual_CardGenerator
   ```

2. (Recommended) Create and activate a virtual environment:

   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask server:

   ```bash
   python app.py
   ```

5. Open your browser and navigate to:

   ```text
   http://127.0.0.1:5000
   ```

To enable Flask's debug mode during local development, set `FLASK_DEBUG=true` before running `python app.py`.

## API Documentation

### `POST /profile`

Accepts a JSON body with user profile fields and validates them on the server.

#### Request Body

```json
{
  "name": "Rithika",
  "bio": "Full Stack Development Student",
  "image_url": "https://example.com/profile.jpg"
}
```

#### Validation Rules

| Field       | Rules                                                                 |
| ----------- | --------------------------------------------------------------------- |
| `name`      | Required, string, trimmed of leading/trailing spaces, cannot be empty |
| `bio`       | Required, string, trimmed, cannot be empty, maximum 200 characters    |
| `image_url` | Required, string, trimmed, must start with `https://` and have a host |

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "profile": {
    "name": "Rithika",
    "bio": "Full Stack Development Student",
    "image_url": "https://example.com/profile.jpg"
  }
}
```

#### Error Responses (`400 Bad Request`)

```json
{
  "error": "Bio must not exceed 200 characters."
}
```

```json
{
  "error": "Image URL must start with https://"
}
```

#### Quick Test with `curl`

```bash
curl -X POST http://127.0.0.1:5000/profile \
  -H "Content-Type: application/json" \
  -d '{"name":"Rithika","bio":"Full Stack Development Student","image_url":"https://example.com/profile.jpg"}'
```

## Security Notes

- The form intentionally uses `novalidate` and omits `maxlength` on the bio field so server-side validation can always be tested and demonstrated directly.
- All user-supplied text returned by the server is inserted via `textContent` to prevent Cross-Site Scripting (XSS).
- Image URLs are restricted to `https://` both on the server and before assigning `img.src` on the client.
- Debug mode defaults to `false` when running `app.py` directly.

## License

This project is open source and available under the MIT License for educational and internship portfolio use.
