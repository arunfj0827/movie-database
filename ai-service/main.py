"""
MOVIEBASE AI Scene Analysis Service
------------------------------------
FastAPI microservice that:
1. Sends the YouTube trailer URL directly to Gemini 2.0 Flash
2. Asks Gemini to identify 4 iconic scenes with timestamps
3. Returns a JSON array of { label, timestamp } objects (Scene Chips)
    (No download needed — Gemini natively understands YouTube URLs)

Start:  uvicorn main:app --reload --port 8000
"""

import asyncio
import json
import os
import re

from google import genai
from google.genai import types as genai_types
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException

load_dotenv()  # reads .env file into os.environ
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Configuration ────────────────────────────────────────────────────────────
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
ALLOWED_ORIGINS = os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:5173,http://localhost:4173",
).split(",")

# Build Gemini client once at startup (no-op if key is empty)
_genai_client: genai.Client | None = None
if GEMINI_API_KEY:
    _genai_client = genai.Client(api_key=GEMINI_API_KEY)

# Model preference list — first available / non-rate-limited wins
_MODELS = ["gemini-1.5-flash", "gemini-2.0-flash-lite", "gemini-2.0-flash"]
ANALYZE_TIMEOUT_SECONDS = 12

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="MOVIEBASE AI Scene Analysis", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory cache  (videoKey → chips list) ──────────────────────────────────
_chips_cache: dict[str, list] = {}


# ── Pydantic models ───────────────────────────────────────────────────────────
class SceneChip(BaseModel):
    label: str
    timestamp: int


# ── Helpers ───────────────────────────────────────────────────────────────────

GEMINI_PROMPT = """
Watch this movie trailer carefully.
Identify the 4 most iconic, high-energy, or emotionally powerful moments.

For each moment provide:
- label: a short 2–3 word description with a relevant emoji at the START
  (e.g. "🔥 Car Chase", "💥 Epic Battle", "😢 Emotional Twist", "🌅 Scenic View")
- timestamp: the exact second in the video where that moment begins (integer)

Return ONLY a valid JSON array with no explanation, no markdown, no code blocks.
Example:
[
  { "label": "💥 Epic Opener", "timestamp": 4 },
  { "label": "🏃 Chase Scene",  "timestamp": 47 },
  { "label": "😢 Big Reveal",   "timestamp": 89 },
  { "label": "🎆 Final Clash",  "timestamp": 112 }
]
"""
def _parse_chips(text: str) -> list[dict]:
    """Extract and validate a JSON chip array from Gemini's response text."""
    json_match = re.search(r"\[.*?\]", text, re.DOTALL)
    if not json_match:
        raise RuntimeError(f"Could not parse JSON from Gemini response:\n{text}")
    chips = json.loads(json_match.group())
    validated: list[dict] = []
    for chip in chips:
        if isinstance(chip, dict) and "label" in chip and "timestamp" in chip:
            validated.append({
                "label": str(chip["label"]),
                "timestamp": int(chip["timestamp"]),
            })
    return validated


def _analyze_with_youtube_url(video_key: str) -> list[dict]:
    """
    Send a YouTube URL directly to Gemini — no download needed.
    Gemini 2.0 Flash natively ingests YouTube videos via file_uri.
    Falls back through model list and fails fast on quota/rate limits.
    """
    if _genai_client is None:
        raise RuntimeError("Gemini client not initialised — check GEMINI_API_KEY")

    youtube_url = f"https://www.youtube.com/watch?v={video_key}"
    video_part = genai_types.Part(
        file_data=genai_types.FileData(
            file_uri=youtube_url,
            mime_type="video/mp4",
        )
    )

    last_error: Exception | None = None
    for model in _MODELS:
        try:
            response = _genai_client.models.generate_content(
                model=model,
                contents=[video_part, GEMINI_PROMPT],
            )
            return _parse_chips(response.text.strip())
        except Exception as exc:
            last_error = exc
            msg = str(exc)
            if "429" in msg or "RESOURCE_EXHAUSTED" in msg:
                print(f"[{model}] Rate limited, trying next model...")
                continue
            if "not supported" in msg.lower() or "400" in msg:
                continue
            raise

    raise RuntimeError(f"All models failed. Last error: {last_error}")


async def _analyze_trailer_async(video_key: str) -> list[dict]:
    """Run the blocking Gemini call in a thread pool so FastAPI stays responsive."""
    return await asyncio.to_thread(_analyze_with_youtube_url, video_key)


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "gemini_configured": _genai_client is not None}


@app.get("/api/scene-chips/{video_key}", response_model=list[SceneChip])
async def get_scene_chips(video_key: str):
    """
    Analyze a YouTube trailer and return Scene Chips.

    Path param: video_key — the YouTube video ID (e.g. "dQw4w9WgXcQ")
    Returns: [ { "label": "🔥 Car Chase", "timestamp": 45 }, ... ]
    """
    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is not configured. Set it in the .env file.",
        )

    # Sanitize key (only alphanumeric + - _)
    if not re.match(r"^[\w\-]{5,20}$", video_key):
        raise HTTPException(status_code=400, detail="Invalid video key format")

    # Cache hit
    if video_key in _chips_cache:
        return _chips_cache[video_key]

    try:
        chips = await asyncio.wait_for(
            _analyze_trailer_async(video_key),
            timeout=ANALYZE_TIMEOUT_SECONDS,
        )
    except asyncio.TimeoutError:
        chips = []
    except RuntimeError as exc:
        print(f"Scene analysis failed for {video_key}: {exc}")
        chips = []
    except Exception as exc:
        print(f"Unexpected scene analysis error for {video_key}: {exc}")
        chips = []

    _chips_cache[video_key] = chips
    return chips
