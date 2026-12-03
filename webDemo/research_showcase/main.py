import asyncio
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from physics_engine import SimulationEngine

# Author: Rian Jalakam

app = FastAPI(title="Multi-Domain Research Simulation Platform")
engine = SimulationEngine()

@app.get("/")
async def serve_index():
    return FileResponse("static/index.html")

@app.websocket("/ws/sim")
async def simulation_ws(websocket: WebSocket):
    await websocket.accept()
    
    async def receive_controls():
        try:
            while True:
                msg = await websocket.receive_text()
                data = json.loads(msg)
                if data.get("action") == "reset":
                    engine.reset()
                elif data.get("action") == "toggle_pause":
                    engine.paused = not engine.paused
                else:
                    engine.update_params(data)
        except WebSocketDisconnect:
            pass

    receiver_task = asyncio.create_task(receive_controls())

    try:
        while True:
            state = engine.step(dt=0.05)
            await websocket.send_json(state)
            await asyncio.sleep(0.05)
    except WebSocketDisconnect:
        receiver_task.cancel()

app.mount("/static", StaticFiles(directory="static"), name="static")
