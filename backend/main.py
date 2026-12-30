from fastapi import FastAPI

app = FastAPI(title="PawStudio")


@app.get("/api/health")
def health():
    return {"status": "ok"}
