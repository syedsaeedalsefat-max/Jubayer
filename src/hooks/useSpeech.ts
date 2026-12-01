import { useCallback, useEffect, useRef, useState } from 'react';

export interface AlarmLogEntry {
  id: string;
  timestamp: string;
  message: string;
  reason: string;
}

const LOG_STORAGE_KEY = 'dme49a_g05_ai_log';
const MUTE_STORAGE_KEY = 'dme49a_g05_alarm_muted';

export const ALARM_SPEECH_TEXT =
  'Alert! Alert! Cooling-water pump bracket failure. Pump misalignment causing high-temperature freshwater leak. Please increase plate thickness or activate the gusset reinforcement.';

function readStoredLogs(): AlarmLogEntry[] {
  try {
    const raw = localStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function useSpeechAlarm(isSafe: boolean, failureReason: string) {
  const [isMuted, setIsMuted] = useState<boolean>(readStoredMuted);
  const [logs, setLogs] = useState<AlarmLogEntry[]>(readStoredLogs);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const prevSafeRef = useRef<boolean>(true);
  const isInitialMountRef = useRef<boolean>(true);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const appendLog = useCallback((message: string, reason: string) => {
    const entry: AlarmLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      message,
      reason,
    };
    setLogs((prev) => {
      const next = [entry, ...prev].slice(0, 25);
      try {
        localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const speakAlarm = useCallback(
    (text: string) => {
      if (!speechSupported || isMuted) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.02;
        utterance.pitch = 1.05;
        utterance.volume = 1.0;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [isMuted, speechSupported]
  );

  // Trigger voice & log ONLY on transition into failure (debounced against repeated re-renders)
  useEffect(() => {
    const wasSafe = prevSafeRef.current;
    prevSafeRef.current = isSafe;

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!isSafe) {
        appendLog(ALARM_SPEECH_TEXT, failureReason);
        speakAlarm(ALARM_SPEECH_TEXT);
      }
      return;
    }

    if (wasSafe && !isSafe) {
      appendLog(ALARM_SPEECH_TEXT, failureReason);
      speakAlarm(ALARM_SPEECH_TEXT);
    } else if (!wasSafe && isSafe && speechSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isSafe, failureReason, appendLog, speakAlarm, speechSupported]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next && speechSupported) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      return next;
    });
  }, [speechSupported]);

  const clearLogs = useCallback(() => {
    setLogs([]);
    try {
      localStorage.removeItem(LOG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const testVoice = useCallback(() => {
    if (!speechSupported || isMuted) return;
    speakAlarm(ALARM_SPEECH_TEXT);
  }, [isMuted, speakAlarm, speechSupported]);

  return {
    isMuted,
    isSpeaking,
    speechSupported,
    logs,
    toggleMute,
    clearLogs,
    testVoice,
  };
}
