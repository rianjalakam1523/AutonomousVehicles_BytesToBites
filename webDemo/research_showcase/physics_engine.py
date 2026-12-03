import math
import random

# Author: Rian Jalakam

class SimulationEngine:
    def __init__(self):
        self.reset()
        self.paused = False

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

    def update_params(self, params: dict):
        for key in ["velocity", "steering", "ambient_temp", "em_noise"]:
            if key in params:
                setattr(self, key, float(params[key]))

    def step(self, dt: float = 0.05) -> dict:
        if not self.paused:
            # 1. Kinematics & Linear Algebra (2D Bicycle ODEs)
            self.x += self.velocity * math.cos(self.yaw) * dt
            self.y += self.velocity * math.sin(self.yaw) * dt
            self.yaw += (self.velocity / self.wheelbase) * math.tan(self.steering) * dt

            # 2. Thermodynamics (Newton's Law of Cooling + Joule Heating)
            power_load = abs(self.velocity) * 2.8 + (self.em_noise * 12.0)
            heat_dissipation = 0.12 * (self.core_temp - self.ambient_temp)
            self.core_temp += (power_load * 0.08 - heat_dissipation) * dt

        power_load = 0.0 if self.paused else abs(self.velocity) * 2.8 + (self.em_noise * 12.0)
        snr = max(1.0, 25.0 / (1.0 + self.em_noise * 8.0))
        sensor_confidence = min(0.999, 1.0 - math.exp(-snr / 6.0) + random.uniform(-0.005, 0.005))

        return {
            "pose": {"x": round(self.x, 3), "y": round(self.y, 3), "yaw": round(self.yaw, 4)},
            "thermo": {"core_temp": round(self.core_temp, 2), "power_w": round(power_load, 2)},
            "em": {"snr_db": round(snr, 2), "confidence": round(sensor_confidence, 4)},
            "paused": self.paused
        }
