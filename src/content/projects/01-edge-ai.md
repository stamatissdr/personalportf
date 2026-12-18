---
number: "01"
title: "Smart Factory Edge AI —"
italic: "Dynamic Offloading System"
year: "2025 — 2026"
status: "In progress"
link: "https://github.com/stamatissdr/edge-ai-smart-factory"
type: "Undergraduate thesis"
stack:
  - Python
  - paho-mqtt
  - YOLO
  - K3s
  - Docker
  - Mosquitto
  - Ubuntu 24.04
  - RPi 5
---
Distributed edge inference system for smart factories. A central manager dynamically offloads YOLO computer-vision tasks to a fleet of Raspberry Pi 5 worker nodes over MQTT, orchestrated through K3s. Built to keep latency low and the central server free when the factory floor throws bursts of vision work at the pipeline.
