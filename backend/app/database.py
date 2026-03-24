# Major Project/backend/app/database.py
import os
from motor.motor_asyncio import AsyncIOMotorClient
import chromadb
from chromadb.config import Settings
from dotenv import load_dotenv

load_dotenv()

# --- MONGODB SETUP ---
MONGO_URL = os.getenv("MONGO_URL", "mongodb://127.0.0.1:27017")
client = AsyncIOMotorClient(MONGO_URL)
mongodb = client.smarttext_db

# Collections
users_collection = mongodb.get_collection("users")
test_results_collection = mongodb.get_collection("test_results")
chapters_collection = mongodb.get_collection("chapters")


# --- CHROMADB SETUP ---
# Store vector database locally in a "chroma_data" folder
CHROMA_PERSIST_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "chroma_data")

chroma_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)

# Collections for embeddings
def get_chroma_collection():
    return chroma_client.get_or_create_collection(
        name="text_chunks",
        metadata={"hnsw:space": "cosine"} # Use cosine similarity for text embeddings
    )