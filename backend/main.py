import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 1. Initialize Socket.io Async Server
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")

# 2. Initialize FastAPI App
app = FastAPI()

# 3. Add CORS Middleware for standard HTTP routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Standard REST API Route
@app.get("/")
def read_root():
    return {"message": "Project Management API is running!"}

# 5. Socket.io Event Handlers
@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")

@sio.event
async def create_task(sid, data):
    print(f"Task created event received from {sid}: {data}")
    await sio.emit("task_created", data)

@sio.event
async def update_task(sid, data):
    print(f"Task updated event received from {sid}: {data}")
    await sio.emit("task_updated", data)

@sio.event
async def delete_task(sid, data):
    print(f"Task deleted event received from {sid}: {data}")
    await sio.emit("task_deleted", data)

# 6. Wrap FastAPI app with Socket.io using ASGIApp
# Assigned to 'app' so you can run it normally with: uvicorn main:app --reload
app = socketio.ASGIApp(sio, app)

import os
import uvicorn

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port)