
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from openai import OpenAI, OpenAIError
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables
load_dotenv()

# Initialize FastAPI
app = FastAPI(
    title="Moroccan Food Vault API",
    description="AI assistant for Moroccan cuisine",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define request structure
class ChatRequest(BaseModel):
    message: str


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to Moroccan Food Vault API!"
    }


# Health endpoint
@app.get("/health")
def health_check():
    return {
        "status": "API is running"
    }


# Chat endpoint connected to Groq
@app.post("/chat")
def chat(request: ChatRequest):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Groq API key is missing."
        )

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    try:
        client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1"
        )

        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
           messages=[
                {
                    "role": "system",
                    "content": (
                        "You are Moroccan Food Vault, "
                        "a friendly assistant specialized in "
                        "Moroccan cuisine, recipes and ingredients. "
                        "Answer in the same language as the user: "
                        "French, Arabic or Moroccan Darija."
                    )
                },
                {
                    "role": "user",
                    "content": request.message
                }
            ]
        )

        return {
            "user_message": request.message,
            "bot_response": response.choices[0].message.content
        }

    except OpenAIError as e:
        print("Groq API error:", str(e))

        raise HTTPException(
            status_code=502,
            detail="The AI service is temporarily unavailable."
        )
