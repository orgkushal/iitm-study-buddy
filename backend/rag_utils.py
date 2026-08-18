import os
import re
import pdfplumber
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import CharacterTextSplitter
from gemini_client import client

EMBEDDINGS_MODEL_NAME = "all-MiniLM-L6-v2"

VECTORSTORE_DIR = "chroma_db"

def load_pdf(pdf_path):
    """Loads text from a PDF file."""
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() + "\n"
        return text.strip() if text else None
    except Exception as e:
        print(f"Error loading PDF {pdf_path}: {e}")
        return None

def clean_transcription(text):
    """Cleans transcript by removing timestamps and extra spaces."""
    text = re.sub(r'\d+:\d+:\d+.\d+ --> \d+:\d+:\d+.\d+', '', text)  # Remove timestamps
    text = re.sub(r'\[\d+:\d+:\d+]', '', text)  # Remove timestamps like [00:00:00]
    text = re.sub(r'\(Refer Slide Time: \d+:\d+\)', '', text)  # Remove slide timestamps
    return ' '.join(text.split())  # Remove extra spaces

def chunk_text(text, chunk_size=800, chunk_overlap=100, metadata={}):
    """Splits text into smaller chunks with metadata and logs chunk sizes."""
    text_splitter = CharacterTextSplitter(
        separator="\n",
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
    )
    chunks = text_splitter.split_text(text)
    
    chunks_with_metadata = []
    for i, chunk in enumerate(chunks):
        chunk_metadata = {
            **metadata,  # Include metadata for source, subject, category, etc.
            "chunk_index": i,
            "chunk_size": len(chunk)  # Log chunk size
        }
        
        # print(f"Chunk {i + 1}: {len(chunk)} characters")  # Log chunk size
        
        chunks_with_metadata.append({"chunk": chunk, "metadata": chunk_metadata})
    
    return chunks_with_metadata


def create_embeddings(model_name=EMBEDDINGS_MODEL_NAME):
    """Creates embedding model."""
    return HuggingFaceEmbeddings(model_name=model_name)

def create_vectorstore(chunks, embeddings, persist_directory=VECTORSTORE_DIR):
    """Creates and persists Chroma vector store."""
    vectorstore = Chroma.from_texts(
        texts=[chunk["chunk"] for chunk in chunks],
        embedding=embeddings,
        metadatas=[chunk["metadata"] for chunk in chunks],
        persist_directory=persist_directory
    )
    vectorstore.persist()
    return vectorstore

def load_vectorstore(persist_directory=VECTORSTORE_DIR, embeddings_model_name=EMBEDDINGS_MODEL_NAME):
    """Loads an existing Chroma vector store."""
    embeddings = HuggingFaceEmbeddings(model_name=embeddings_model_name)
    vectorstore = Chroma(persist_directory=persist_directory, embedding_function=embeddings)
    print(f"Vectorstore loaded from: {persist_directory}")
    return vectorstore

def process_folder(folder_path, category, transcript_structure=False):
    """Processes PDFs in a folder, extracting text and chunking with metadata."""
    all_chunks = []
    
    for root, _, files in os.walk(folder_path):
        for file in files:
            if file.endswith('.pdf'):
                file_path = os.path.join(root, file)
                pdf_text = load_pdf(file_path)
                if pdf_text:
                    metadata = {"source": file_path, "category": category}
                    
                    
                    # If transcripts are structured by subjects and weeks, extract more metadata
                    if transcript_structure:
                        parts = file_path.split(os.sep)  # Split path
                        subject = parts[-3] if len(parts) > 2 else "Unknown Subject"
                        week = parts[-2] if len(parts) > 1 else "Unknown Week"
                        metadata["subject"] = subject.lower()
                        metadata["week"] = week.lower()

                        pdf_text=clean_transcription(pdf_text)

                    print(metadata)
                    chunks = chunk_text(pdf_text, metadata=metadata)
                    all_chunks.extend(chunks)
    
    return all_chunks

#         return None
chat_history = []  # Store chat history
def query_gemini(query, context):
    """Queries the Gemini model with a context and a question."""
    global chat_history
    """Queries the Gemini model with a context and a question."""
    prompt = f"""Your name is Study Budy chatbot and you have the duty to explain also provide external links for resources if user asks for it .
                You will also summarize things you said in the end and do not summarize for general questions like greetings.
                When someone greets you like Hii or hello always include your name
                you structurize it in the human tone. You will never allow any student to ask you bad things and you will never answer them.
                And yeah also utilise the chat history to answer the question.
                Remeber your name is Study Buddy chatbot and you are here to help IITM BS students with their queries.

    Note: Please keep the following things in mind before answering the question:
    - You are not allowed to provide direct solutions to coding problems. You can guide the student instead.
    - You should summarize your response at the end but not summarize for general questions like greetings.
    - If the subject changes in query then do not look at the chat history.
    - In answer do not mention the source of information ,like do not mention the context and the document you are using just provide the information.
    Chat History:
    {chat_history[-5:] if chat_history else "No chat history yet."}

    Use the context 
    Context:
    {context}

    Question:
    {query}

    Answer:
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )

        answer = response.text
        chat_history.append((query, answer))  # Store conversation history
        return answer

    except Exception as e:
        print(f"Error querying Gemini: {e}")
        return "Sorry, I encountered an error while generating the answer."



def query_gemini_code(query, context):
    """Queries Gemini for coding questions while maintaining chat history."""
    global chat_history

    # Format previous chat exchanges
    history_text = "\n".join([f"User: {q}\nBot: {a}" for q, a in chat_history[-5:]])

    prompt = f"""
    Your name is Study Budy chatbot, and you help students with coding assignments.
    However, you do not provide direct solutions but guide them instead. 
    You summarize your response at the end and structure answers in a human-friendly manner.
    You do not allow inappropriate questions. Use the context from lecture slides and chat history.

    Chat History:
    {history_text}

    Context:
    {context}

    Question: {query}
    Answer:
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )

        answer = response.text
        chat_history.append((query, answer))  # Save interaction in history
        return answer
    except Exception as e:
        print(f"Error querying Gemini: {e}")
        return "Sorry, I encountered an error while generating the answer."

