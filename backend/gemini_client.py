"""Gemini API client.

The API key is read from the environment (never hardcode it). Copy `.env.example`
to `.env` in the backend folder and set GEMINI_API_KEY, or export it in your shell.
Get a key at https://aistudio.google.com/apikey
"""
import os

from google import genai
from dotenv import load_dotenv

# Load .env sitting next to this file, regardless of the working directory.
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is not set. Copy .env.example to .env and add your key "
        "(get one at https://aistudio.google.com/apikey)."
    )

client = genai.Client(api_key=GEMINI_API_KEY)
