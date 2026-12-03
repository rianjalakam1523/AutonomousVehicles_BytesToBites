import math
import random

# Author: Rian Jalakam

class SimulationEngine:
    def __init__(self):
        self.reset()
        self.paused = False
        self.domain = "kinematics"

    def reset(self):
        self.x = 0.0
        self.y = 0.0
        self.yaw = 0.0
        self.velocity = 3.0
        self.steering = 0.0
        self.ambient_temp = 25.0
        self.core_temp = 42.0
        self.em_noise = 0.15
        self.wheelbase = 1.8
        self.voltage = 12.0
        self.resistance = 4.7
        self.frequency = 60.0
        self.volatility = 0.18
        self.learning_rate = 0.001

    def update_params(self, params: dict):
        if "domain" in params:
            self.domain = params["domain"]
        for key in ["velocity", "steering", "ambient_temp", "em_noise", "voltage", "resistance", "frequency", "volatility", "learning_rate"]:
            if key in params:
                setattr(self, key, float(params[key]))

    def step(self, dt: float = 0.05) -> dict:
        if not self.paused:
            self.x += self.velocity * math.cos(self.yaw) * dt
            self.y += self.velocity * math.sin(self.yaw) * dt
            self.yaw += (self.velocity / self.wheelbase) * math.tan(self.steering) * dt

            power_load = abs(self.velocity) * 2.8 + (self.em_noise * 12.0)
            heat_dissipation = 0.12 * (self.core_temp - self.ambient_temp)
            self.core_temp += (power_load * 0.08 - heat_dissipation) * dt

        current_ac = (self.voltage / self.resistance) * math.sin(2 * math.pi * self.frequency * 0.1)
        portfolio_roi = 8.5 + (random.uniform(-1, 1) * self.volatility * 10)
        ai_loss = max(0.01, 0.45 * math.exp(-self.x * 0.1) + random.uniform(-0.02, 0.02))

        return {
            "pose": {"x": round(self.x, 3), "y": round(self.y, 3), "yaw": round(self.yaw, 4)},
            "thermo": {"core_temp": round(self.core_temp, 2), "power_w": round(abs(self.velocity) * 2.8, 2)},
            "em": {"snr_db": round(max(1.0, 25.0 / (1.0 + self.em_noise * 8.0)), 2), "confidence": round(0.99, 4)},
            "circuits": {"current_a": round(current_ac, 3), "impedance": round(self.resistance, 2)},
            "finance": {"roi_pct": round(portfolio_roi, 2), "volatility": round(self.volatility, 3)},
            "ai": {"loss": round(ai_loss, 4), "lr": self.learning_rate},
            "domain": self.domain,
            "paused": self.paused
        }
