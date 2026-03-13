"""Quick test: can Gemini accept a YouTube URL directly?"""
import os, sys
from pathlib import Path
from dotenv import load_dotenv

# Load the .env from the ai-service directory
load_dotenv(Path(__file__).parent / ".env")

from google import genai

api_key = os.environ.get("GEMINI_API_KEY", "")
if not api_key:
    sys.exit("GEMINI_API_KEY not set")

client = genai.Client(api_key=api_key)

print("Testing YouTube URL in Gemini...")
try:
    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=[
            genai.types.Part(
                file_data=genai.types.FileData(
                    file_uri="https://www.youtube.com/watch?v=KlyknsTJk0Y",
                    mime_type="video/mp4",
                )
            ),
            "What movie is this trailer for? Reply in one sentence.",
        ],
    )
    print("SUCCESS:", response.text)
except Exception as e:
    print("FAILED:", e)
