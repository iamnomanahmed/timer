"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const DURATIONS = { work: 25 * 60, short: 5 * 60, long: 15 * 60 };
const LABELS = { work: "Focus session", short: "Short break", long: "Long break" };
const CIRC = 2 * Math.PI * 108;

// Voice announcements for each transition
const ANNOUNCEMENTS = {
  workEnd: "Stop it now, it's break time!",
  shortBreakEnd: "Break is ended. Time to focus!",
  longBreakEnd: "Break is ended. Time to focus!",
};

export default function PomodoroTimer() {
  const [mode, setMode] = useState("work");
  const [remaining, setRemaining] = useState(DURATIONS.work);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [announcement, setAnnouncement] = useState("");

  const intervalRef = useRef(null);
  const modeRef = useRef(mode);
  const sessionsRef = useRef(sessions);
  const voiceEnabledRef = useRef(voiceEnabled);

  modeRef.current = mode;
  sessionsRef.current = sessions;
  voiceEnabledRef.current = voiceEnabled;

  // Speak a message using the Web Speech API
  const speak = useCallback((text) => {
    setAnnouncement(text);
    if (!voiceEnabledRef.current) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }, []);

  // Switch to a new mode, optionally auto-starting it
  const switchMode = useCallback((newMode, autoStart, announceText) => {
    setMode(newMode);
    setRemaining(DURATIONS[newMode]);
    setRunning(autoStart);
    if (announceText) speak(announceText);
  }, [speak]);

  // Timer tick effect
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 0) {
            // Session finished - decide what happens next
            const currentMode = modeRef.current;

            if (currentMode === "work") {
              const newSessions = sessionsRef.current + 1;
              setSessions(newSessions);
              const nextMode = newSessions % 4 === 0 ? "long" : "short";
              // Announce: time to break
              switchMode(nextMode, false, ANNOUNCEMENTS.workEnd);
            } else if (currentMode === "short") {
              switchMode("work", false, ANNOUNCEMENTS.shortBreakEnd);
            } else {
              switchMode("work", false, ANNOUNCEMENTS.longBreakEnd);
            }

            setRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, switchMode]);

  const toggle = () => setRunning((r) => !r);

  const reset = () => {
    setRunning(false);
    setRemaining(DURATIONS[mode]);
    setAnnouncement("");
  };

  const changeMode = (newMode) => {
    setRunning(false);
    setMode(newMode);
    setRemaining(DURATIONS[newMode]);
    setAnnouncement("");
  };

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const timeDisplay = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const frac = remaining / DURATIONS[mode];
  const dashOffset = (CIRC * (1 - frac)).toFixed(1);

  return (
    <div className="card">
      <h1>Pomodoro Timer</h1>

      <div className="modes">
        <button
          className={mode === "work" ? "active" : ""}
          onClick={() => changeMode("work")}
        >
          Focus
        </button>
        <button
          className={mode === "short" ? "active" : ""}
          onClick={() => changeMode("short")}
        >
          Short break
        </button>
        <button
          className={mode === "long" ? "active" : ""}
          onClick={() => changeMode("long")}
        >
          Long break
        </button>
      </div>

      {announcement && <div className="announcement">{announcement}</div>}

      <div className="ring-wrap">
        <svg width="240" height="240" viewBox="0 0 240 240">
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="var(--border)"
            strokeWidth="10"
          />
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="10"
            strokeLinecap="round"
            transform="rotate(-90 120 120)"
            strokeDasharray={CIRC.toFixed(1)}
            strokeDashoffset={dashOffset}
          />
          <text
            x="120"
            y="128"
            textAnchor="middle"
            id="time-display"
            fill="var(--text)"
          >
            {timeDisplay}
          </text>
          <text x="120" y="158" textAnchor="middle" id="mode-label">
            {LABELS[mode]}
          </text>
        </svg>
      </div>

      <div className="controls">
        <button id="start-pause" onClick={toggle}>
          {running ? "Pause" : "Start"}
        </button>
        <button id="reset" title="Reset" aria-label="Reset" onClick={reset}>
          &#8635;
        </button>
      </div>

      <div className="sessions">
        <span>Sessions completed</span>
        <span>{sessions}</span>
      </div>

      <div className="voice-toggle">
        <label>
          <input
            type="checkbox"
            checked={voiceEnabled}
            onChange={(e) => setVoiceEnabled(e.target.checked)}
          />
          Voice announcements
        </label>
      </div>
    </div>
  );
}
