# Major Project/backend/app/services/vector_store.py
from sentence_transformers import SentenceTransformer
from app.database import get_chroma_collection

# Load the embedding model (This will download a ~100MB model the first time you run it)
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')

def store_chapter_chunks(chapter_id: str, chunks: list[str]):
    collection = get_chroma_collection()
    
    # Generate unique IDs for each chunk
    ids = [f"{chapter_id}_chunk_{i}" for i in range(len(chunks))]
    
    # Store metadata so we know which chapter these chunks belong to
    metadatas = [{"chapter_id": chapter_id} for _ in chunks]
    
    # Generate embeddings
    embeddings = embedding_model.encode(chunks).tolist()
    
    # Add to ChromaDB
    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas
    )