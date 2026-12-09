
import { useEffect, useRef, useState } from "react";
import Auth from "./auth/Auth";
import { supabase } from "./supabaseClient";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./App.css";

const initialSensor = {
  heartRate: 76,
  spo2: 98,
  acceleration: 1.02,
  movement: "Stable",
};


function makeReading(previous) {
  // Smoothly changing simulated heart rate
  const heartRate = Math.max(
    60,
    Math.min(
      110,
      previous.heartRate + Math.round((Math.random() - 0.5) * 6)
    )
  );

  // Small variations in simulated SpO2
  const spo2 = Math.max(
    95,
    Math.min(
      100,
      previous.spo2 + Math.round((Math.random() - 0.5) * 2)
    )
  );

  // Simulate movement magnitude around 1 g
  const acceleration = Number(
    Math.max(
      0.75,
      Math.min(
        1.5,
        previous.acceleration + (Math.random() - 0.5) * 0.12
      )
    ).toFixed(2)
  );

  return {
    heartRate,
    spo2,
    acceleration,
    movement:
      acceleration > 1.25 ? "Movement variation" : "Stable",
  };
}


  
function calculateRisk(sensor) {
  let score = 0;

  // Demo thresholds only — not clinical cutoffs
  if (sensor.heartRate < 60 || sensor.heartRate > 100) {
    score += 1;
  }

  if (sensor.spo2 < 95) {
    score += 1;
  }

  if (sensor.acceleration > 1.25) {
    score += 1;
  }

  if (score >= 2) {
    return {
      level: "High",
      color: "#FB7185",
      message: "Multiple demo thresholds crossed",
      percentage: 85,
    };
  }

  if (score === 1) {
    return {
      level: "Moderate",
      color: "#FBBF24",
      message: "A demo threshold was crossed",
      percentage: 50,
    };
  }

  return {
    level: "Normal",
    color: "#4ADE80",
    message: "No demo thresholds crossed",
    percentage: 20,
  };
}



function MetricCard({ icon, label, value, unit, color, detail }) {
  return (
    <article className={`metric-card ${color}`}>
      <div className="metric-top">
        <div className="metric-icon">{icon}</div>
        <span className="metric-label">{label}</span>
        <span className="metric-pulse">⌁</span>
      </div>
      <div className="metric-value">
        {value}<small>{unit}</small>
      </div>
      <p className="metric-detail">{detail}</p>
      <div className="metric-glow" />
    </article>
  );
}

function App() {

  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Logout error:", error.message);
  }
};

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error.message);
      }

      setSession(data?.session ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const [running, setRunning] = useState(false);
  const [dataMode, setDataMode] = useState("simulation");
  const [esp32Connected, setEsp32Connected] = useState(false);
  const ESP32_URL = "http://192.168.1.100";
  const fetchESP32Data = async () => {
  try {
    const response = await fetch(`${ESP32_URL}/api/data`);

    if (!response.ok) {
      throw new Error("ESP32 connection failed");
    }

    const data = await response.json();

    setSensor(data);
    sensorRef.current = data;
    setEsp32Connected(true);
    setLastUpdated(new Date().toLocaleTimeString());
  } catch (error) {
    setEsp32Connected(false);
    console.error("ESP32 Error:", error);
  }
};
  const [sensor, setSensor] = useState(initialSensor);
  const risk = calculateRisk(sensor);
  const sensorRef = useRef(initialSensor);
  const [history, setHistory] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      time: `${String(10 + Math.floor(i / 6)).padStart(2, "0")}:${String((i * 5) % 60).padStart(2, "0")}`,
      heartRate: 74 + Math.round(Math.sin(i * 0.8) * 7),
    }))
  );
  const [lastUpdated, setLastUpdated] = useState("--:--:--");


useEffect(() => {
  if (!running) return;

  const update = async () => {
    if (dataMode === "live") {
      await fetchESP32Data();
    } else {
      const next = makeReading(sensorRef.current);

      sensorRef.current = next;

      setSensor(next);
      setLastUpdated(new Date().toLocaleTimeString());
    }

    setHistory((previous) => [
      ...previous.slice(-23),
      {
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        heartRate:
          dataMode === "live"
            ? sensorRef.current.heartRate
            : sensor.heartRate,
      },
    ]);
  };

  update();

  const timer = setInterval(update, 2000);


  return () => clearInterval(timer);
}, [running, dataMode]);

  const resetSimulation = () => {
    setRunning(false);
    setSensor(initialSensor);
    sensorRef.current = initialSensor;
    setLastUpdated("--:--:--");
    setHistory([
      { time: "Start", heartRate: 76 },
      { time: "Sample 2", heartRate: 81 },
      { time: "Sample 3", heartRate: 74 },
      { time: "Sample 4", heartRate: 85 },
      { time: "Sample 5", heartRate: 79 },
    ]);
  };


  if (authLoading) {
    return (
      <div className="auth-page">
        <h2>Loading Dizziness Risk Monitor...</h2>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }


  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">♡</div>
          <div>
            <strong>DIZZINESS</strong>
            <span>RISK MONITOR</span>
          </div>
        </div>

        <div className="side-section">WORKSPACE</div>
        <div className="nav-item active"><span>▦</span> Dashboard</div>
        <div className="nav-item"><span>◷</span> Sensor History</div>
        <div className="nav-item"><span>⌘</span> Device Status</div>

      <div className="sidebar-bottom">
       <div
         className="connection-dot"
         style={{
           background: esp32Connected ? "#4ADE80" : "#FB7185",
         }}
       />
       <div>
         <strong>Wearable Device</strong>
         <span>
           {esp32Connected ? "Connected" : "Not connected"}
         </span>
       </div>
       <span className="link-icon">⌁</span>
      </div>
            

      <button
        onClick={handleLogout}
        style={{
          width: "100%",
          marginTop: "20px",
          padding: "12px",
          borderRadius: "10px",
          background: "rgba(251, 113, 133, 0.12)",
          color: "#FB7185",
          border: "1px solid rgba(251, 113, 133, 0.3)",
          cursor: "pointer",
          fontWeight: "600",
        }}
      >
        ↪ Logout
      </button>

      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">WEARABLE HEALTH MONITORING SYSTEM</div>
            <h1>Dizziness Risk Monitor</h1>
            <p className="page-subtitle">
              Real-time sensor monitoring and AI integration workspace
            </p>
          </div>

          <div className="topbar-right">
            <div className={`live-badge ${running ? "is-live" : ""}`}>
              <span />
              {running ? "SIMULATION LIVE" : "SIMULATION PAUSED"}
            </div>
            <span className="clock">{lastUpdated}</span>
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <h2>Monitoring Overview <span className="wave">✳</span></h2>
            <p>Simulated sensor data · Demo environment</p>
          </div>

          <div className="controls">
            

    <select
    value={dataMode}
    onChange={(e) => setDataMode(e.target.value)}
    style={{
      padding: "12px",
      borderRadius: "10px",
      background: "#17243a",
      color: "#ffffff",
      border: "1px solid #334766",
      cursor: "pointer",
    }}
  >
    <option value="simulation">Simulation Mode</option>
    <option value="live">Live Mode</option>
  </select>

  <button className="reset-button" onClick={resetSimulation}>
    ↺ Reset
  </button>

  <button
    className={`start-button ${running ? "stop-button" : ""}`}
    onClick={() => setRunning((value) => !value)}
  >
    {running ? "Ⅱ Pause Simulation" : "▶ Start Simulation"}
  </button>


          </div>
        </section>

        <section className="metrics-grid">
          <MetricCard
            icon="♥"
            label="Heart Rate"
            value={sensor.heartRate}
            unit=" bpm"
            color="pink"
            detail="Simulated pulse reading"
          />
          <MetricCard
            icon="◉"
            label="Blood Oxygen (SpO₂)"
            value={sensor.spo2}
            unit="%"
            color="blue"
            detail="Simulated SpO₂ estimate"
          />
          <MetricCard
            icon="⌁"
            label="Acceleration"
            value={sensor.acceleration}
            unit=" g"
            color="purple"
            detail="Simulated movement magnitude"
          />
        </section>

        <section className="content-grid">
          <article className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <div className="panel-title">
                  <span className="heading-icon">⌁</span>
                  Heart Rate Trends
                </div>
                <p>Live-updating simulated readings</p>
              </div>
              <div className="chart-legend">
                <span /> Heart rate <small>(bpm)</small>
              </div>
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={history}
                  margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="heartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#20e6b2" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#20e6b2" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#203454" strokeDasharray="4 5" />
                  <XAxis
                    dataKey="time"
                    tick={{ fill: "#8295b7", fontSize: 10 }}
                    axisLine={{ stroke: "#263a59" }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={30}
                  />
                  <YAxis
                    domain={[50, 120]}
                    tick={{ fill: "#8295b7", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#101f39",
                      border: "1px solid #29466b",
                      borderRadius: 10,
                      color: "#edf5ff",
                    }}
                    labelStyle={{ color: "#9eb2d4" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="heartRate"
                    name="Heart rate"
                    stroke="#20e6b2"
                    strokeWidth={2.5}
                    fill="url(#heartGradient)"
                    isAnimationActive
                    animationDuration={450}
                    activeDot={{ r: 5, fill: "#20e6b2", stroke: "#07152b", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-note">
              <span className="connection-dot green" />
              {running
                ? "Receiving simulated readings every 2 seconds"
                : "Start simulation to stream new readings"}
            </div>
          </article>

          <article className="panel ai-panel">
            <div className="panel-heading">
              <div>
                <div className="panel-title">AI Prediction Engine</div>
                <p>Model integration status</p>
              </div>
              <span className="ai-icon">✳</span>
            </div>

            <div className="ai-visual">
              <div className="ai-orbit orbit-one" />
              <div className="ai-orbit orbit-two" />
              <div className="ai-core">AI</div>
            </div>

            <div className="model-status">
              <span className="status-square" />
              Model not connected
            </div>
            <p className="ai-description">
              No validated prediction is available. The displayed sensor values
              are simulated and are not being used to diagnose or estimate actual
              dizziness risk.
            </p>
            <div className="ai-footer">
              <span>MODEL STATUS</span>
              <strong>Awaiting integration</strong>
            </div>
          </article>

          <article className="panel movement-panel">
            <div className="panel-heading">
              <div>
                <div className="panel-title">Movement Status</div>
                <p>Illustrative motion indicator</p>
              </div>
              <span className={`movement-badge ${sensor.movement !== "Stable" ? "variation" : ""}`}>
                {sensor.movement}
              </span>
            </div>

            <div className="movement-visual">
              {Array.from({ length: 34 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    height: `${12 + Math.abs(Math.sin(i * 0.72)) * 42 + (i % 4) * 3}px`,
                    animationDelay: `${i * 0.035}s`,
                  }}
                />
              ))}
            </div>
            <div className="movement-footer">
              <span className="connection-dot green" />
              Simulated movement signal
            </div>
          </article>

          <article className="panel readings-panel">
            <div className="panel-heading">
              <div>
                <div className="panel-title">Latest Readings</div>
                <p>Current simulated sensor values</p>
              </div>
              <span className="table-icon">▤</span>
            </div>

            <div className="reading-row">
              <span className="reading-symbol pink-symbol">♥</span>
              <span>Heart Rate</span>
              <strong>{sensor.heartRate} bpm</strong>
            </div>
            <div className="reading-row">
              <span className="reading-symbol blue-symbol">◉</span>
              <span>SpO₂</span>
              <strong>{sensor.spo2}%</strong>
            </div>
            <div className="reading-row">
              <span className="reading-symbol purple-symbol">⌁</span>
              <span>Acceleration</span>
              <strong>{sensor.acceleration} g</strong>
            </div>
            <div className="reading-timestamp">
              Last update: {lastUpdated}
            </div>
          </article>
        </section>
        
<div className="risk-card">
  <div className="risk-heading">
    <div>
      <p className="section-label">DIZZINESS RISK INDICATOR</p>
      <h2>Demo Risk Assessment</h2>
    </div>

    <span
      className="risk-badge"
      style={{
        color: risk.color,
        borderColor: risk.color,
      }}
    >
      {risk.level} 
    </span>
  </div>

  
<div className="risk-meter">
  <div className="risk-meter-track">
    
<div
  className="risk-meter-fill"
  style={{
    width: `${risk.percentage}%`,
    background: risk.color,
    boxShadow: `0 0 12px ${risk.color}, 0 0 24px ${risk.color}66`,
  }}
/>

  </div>

  <div className="risk-meter-caption">
    <span>Risk indicator</span>
    <span>{risk.percentage}%</span>
  </div>
</div>


  <p className="risk-message">{risk.message}</p>

  <p className="risk-disclaimer">
    Experimental demo estimate based on simulated sensor data.
    Not a medical prediction.
  </p>
</div>


        <footer className="app-footer">
          <span>◈</span> Educational prototype only
          <i />
          Not for medical decisions
        </footer>
      </main>
    </div>
  );
}

export default App;
