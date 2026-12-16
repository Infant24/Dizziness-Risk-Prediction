# React + Vite

# Real-Time Dizziness Risk Prediction Using Multimodal Wearable Sensors

## Overview

An ongoing project focused on monitoring wearable sensor data to identify potential dizziness risks and provide early alerts to help reduce the risk of falls, particularly among older adults.

The project combines a web-based monitoring dashboard with a planned wearable sensor integration.

## Features

- **User Authentication:** Login and signup functionality using Supabase.
- **Real-Time Monitoring Interface:** Dashboard displaying heart rate, SpO₂ and movement readings.
- **Risk Monitoring:** Rule-based risk indicators showing Low, Moderate and High risk levels.
- **Data Visualization:** Interactive charts for monitoring sensor readings over time.
- **Simulation Mode:** Simulated sensor readings for dashboard testing.
- **Wearable Integration Interface:** ESP32 data-fetching functionality for future hardware integration.

## Tech Stack

- **Frontend:** React.js, Vite, JavaScript
- **Authentication:** Supabase
- **Data Visualization:** Recharts
- **Hardware (planned integration):** ESP32, MAX30102, MPU6050

## Current Development Status

The web dashboard and authentication functionality have been implemented. Sensor readings currently operate in simulation mode. Live wearable hardware integration and further development are in progress.

## Disclaimer

This project is an educational prototype and is not a validated medical device. It should not be used for medical diagnosis or decision-making.

## Future Improvements

- Complete live integration with wearable sensors.
- Develop and validate a predictive risk assessment model.
- Improve early warning and alert functionality.
- Evaluate the system using real-world sensor data.

  ## Application Screenshots

### 1. Login & Signup
![Login and Signup](screenshots/login-screen.png)

### 2. Dashboard Metrics
![Dashboard Metrics](screenshots/dashboard-metrics.png)

### 3. Complete Dashboard
![Dashboard Overview](screenshots/dashboard-overview.png)

### 4. Detailed Dashboard View
![Zoomed Dashboard](screenshots/dashboard-zoomed.png)
