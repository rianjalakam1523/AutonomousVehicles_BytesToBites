from fastapi import FastAPI, WebSocket
from fastapi.staticfiles import StaticFiles
import asyncio
import json

app = FastAPI()

# Mount the static directory so index.html, JS, CSS, and modules are served directly
app.mount("/", StaticFiles(directory="static", html=True), name="static")

# Simulation state
sim_state = {
    "paused": False,
    "pose": {"x": 0.0, "y": 0.0, "yaw": 0.0},
    "voltage": 12.0,
    "frequency": 60.0,
    "em_noise": 0.05,
    "domain": "overview"
}

# WebSocket endpoint for real-time simulation updates & controls
@app.websocket("/ws/sim")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            if not sim_state["paused"]:
                # Simple autonomous motion update loop
                sim_state["pose"]["x"] += 0.05
            
            await websocket.send_text(json.dumps(sim_state))
            await asyncio.sleep(0.05)
            
            # Non-blocking check for incoming client messages
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=0.001)
                msg = json.loads(data)
                if "action" in msg:
                    if msg["action"] == "toggle_pause":
                        sim_state["paused"] = not sim_state["paused"]
                    elif msg["action"] == "reset":
                        sim_state["pose"] = {"x": 0.0, "y": 0.0, "yaw": 0.0}
                if "voltage" in msg:
                    sim_state["voltage"] = msg["voltage"]
                if "frequency" in msg:
                    sim_state["frequency"] = msg["frequency"]
                if "domain" in msg:
                    sim_state["domain"] = msg["domain"]
            except asyncio.TimeoutError:
                pass
    except Exception:
        pass

if __name__ == "__main__":
    import uvicorn
    # Bound to 0.0.0.0 to accept local and Tailscale/network connections
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
