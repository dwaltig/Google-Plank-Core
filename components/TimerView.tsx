import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Protocol } from '../types';
import { PREPARE_DURATION } from '../constants';
import { BackIcon, PlayIcon, PauseIcon, ResetIcon, CheckIcon, SkipIcon, MuteIcon, UnmuteIcon, PlankGuideIcon } from './icons';

interface TimerViewProps {
  protocol: Protocol;
  onBack: () => void;
  onComplete: (protocol: Protocol) => void;
}

type Phase = 'prepare' | 'hold' | 'rest' | 'finished';
type TimerStatus = 'running' | 'paused' | 'idle';

// --- Audio & Haptics ---
let audioContext: AudioContext | null = null;
const initAudio = () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
};

const playBeep = (freq = 523.25, duration = 0.1) => {
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
    oscillator.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
};

const speak = (text: string) => {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(utterance);
    }
};

const vibrate = (pattern: number | number[]) => {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
}

// --- Wake Lock Hook ---
const useWakeLock = () => {
    const wakeLockRef = useRef<WakeLockSentinel | null>(null);

    const request = useCallback(async () => {
        if ('wakeLock' in navigator) {
            try {
                wakeLockRef.current = await navigator.wakeLock.request('screen');
            } catch (err) {
                console.error(`Wake Lock failed: ${err}`);
            }
        }
    }, []);

    const release = useCallback(async () => {
        if (wakeLockRef.current) {
            await wakeLockRef.current.release();
            wakeLockRef.current = null;
        }
    }, []);

    return { request, release };
};


export const TimerView: React.FC<TimerViewProps> = ({ protocol, onBack, onComplete }) => {
  const [phase, setPhase] = useState<Phase>('prepare');
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [timeLeft, setTimeLeft] = useState(PREPARE_DURATION);
  const [currentSet, setCurrentSet] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const wakeLock = useWakeLock();

  const getDurationForPhase = (p: Phase) => {
      switch (p) {
          case 'prepare': return PREPARE_DURATION;
          case 'hold': return protocol.hold;
          case 'rest': return protocol.rest;
          default: return 0;
      }
  }

  const totalDuration = getDurationForPhase(phase);
  const progress = totalDuration > 0 ? timeLeft / totalDuration : 0;

  const cleanupInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const advancePhase = useCallback(() => {
    vibrate(100);
    if (phase === 'prepare') {
        setPhase('hold');
        setTimeLeft(protocol.hold);
        if (!isMuted) speak('Hold');
    } else if (phase === 'hold') {
        if (currentSet < protocol.sets) {
            setPhase('rest');
            setTimeLeft(protocol.rest);
            if (!isMuted) speak('Rest');
        } else {
            setPhase('finished');
            setStatus('idle');
            cleanupInterval();
            if (!isMuted) speak('Workout complete');
            vibrate([100, 50, 100]);
            wakeLock.release();
        }
    } else if (phase === 'rest') {
        setCurrentSet(s => s + 1);
        setPhase('hold');
        setTimeLeft(protocol.hold);
        if (!isMuted) speak(`Set ${currentSet + 1}`);
    }
  }, [phase, currentSet, protocol, isMuted, wakeLock]);


  useEffect(() => {
    if (status !== 'running') return;

    intervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
            if (prev === 0) {
                advancePhase();
                return 0; // This value is temporary until state update
            }
            
            const newTime = prev - 1;

            if (!isMuted && newTime < 3 && newTime >= 0) {
                playBeep(newTime === 0 ? 1046.50 : 523.25);
            }
            return newTime;
        });
    }, 1000);
    
    return cleanupInterval;
  }, [status, advancePhase, isMuted]);

  const handleStartPause = () => {
    initAudio();
    if (status === 'running') {
        setStatus('paused');
        wakeLock.release();
    } else {
        setStatus('running');
        wakeLock.request();
        if (phase === 'prepare' && timeLeft === PREPARE_DURATION && !isMuted) {
             speak('Prepare');
             vibrate(100);
        }
    }
  };
  
  const handleReset = () => {
    cleanupInterval();
    setPhase('prepare');
    setCurrentSet(1);
    setTimeLeft(PREPARE_DURATION);
    setStatus('idle');
    wakeLock.release();
  };

  const handleSkipRest = () => {
      if (phase === 'rest') {
          cleanupInterval(); // stop current timer
          setCurrentSet(s => s + 1);
          setPhase('hold');
          setTimeLeft(protocol.hold);
          if (!isMuted) speak(`Set ${currentSet + 1}`);
          vibrate(100);
          setStatus('running'); // ensure timer restarts
      }
  }

  const phaseColors = {
      prepare: 'text-blue-500',
      hold: 'text-green-500',
      rest: 'text-yellow-500',
      finished: 'text-green-500',
  }
  
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center bg-slate-800 rounded-lg p-6 shadow-lg">
        <div className="w-full flex justify-between items-center">
            <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-700 transition-colors" aria-label="Go back">
                <BackIcon className="w-6 h-6 text-slate-400" />
            </button>
            <h3 className="text-xl font-bold text-blue-300">{protocol.name}</h3>
             <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-full hover:bg-slate-700 transition-colors" aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}>
                {isMuted ? <MuteIcon className="w-6 h-6 text-slate-400" /> : <UnmuteIcon className="w-6 h-6 text-slate-400" />}
            </button>
        </div>
        
        <div className="w-full my-4 flex justify-center items-center h-48 bg-slate-900/50 rounded-lg shadow-md p-4" aria-hidden="true">
            <PlankGuideIcon className="w-auto h-full text-slate-500" />
        </div>

        <div className="relative w-64 h-64 flex items-center justify-center my-4">
            <svg className="absolute w-full h-full transform -rotate-90">
                <circle cx="50%" cy="50%" r={radius} strokeWidth="10" className="text-slate-700" stroke="currentColor" fill="transparent"/>
                <circle 
                    cx="50%" 
                    cy="50%" 
                    r={radius}
                    strokeWidth="10" 
                    className={`${phaseColors[phase]} transition-colors duration-500 ease-in-out`}
                    stroke="currentColor" 
                    fill="transparent"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
            </svg>
            <div 
              key={`${phase}-${currentSet}`} 
              className="flex flex-col items-center animate-phase-in"
            >
                {phase !== 'finished' ? (
                    <>
                        <span className="text-7xl font-bold tracking-tighter tabular-nums">{timeLeft}</span>
                        <span className="text-slate-300 text-lg font-semibold uppercase tracking-wider">{phase}</span>
                        <span className="text-slate-400 text-base">Set {currentSet}/{protocol.sets}</span>
                    </>
                ) : (
                    <div className="text-center">
                        <CheckIcon className="w-16 h-16 text-green-500 mx-auto" />
                        <span className="text-2xl font-bold mt-2">Workout Complete!</span>
                    </div>
                )}
            </div>
        </div>
      
      {phase === 'finished' ? (
          <button 
            onClick={() => onComplete(protocol)}
            className="w-full py-4 bg-green-600 rounded-lg text-lg font-bold flex items-center justify-center gap-2 hover:bg-green-500 transition-colors mt-4"
          >
              Finish & Save
          </button>
      ) : (
        <div className="flex items-center justify-center gap-4 w-full mt-4">
            <button onClick={handleReset} className="p-4 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors" aria-label="Reset timer">
                <ResetIcon className="w-8 h-8 text-slate-300" />
            </button>
            <button onClick={handleStartPause} className="p-6 rounded-full bg-blue-600 hover:bg-blue-500 transition-colors" aria-label={status === 'running' ? 'Pause timer' : 'Start timer'}>
                {status === 'running' ? 
                    <PauseIcon className="w-10 h-10 text-white" /> : 
                    <PlayIcon className="w-10 h-10 text-white" />}
            </button>
            <button 
                onClick={handleSkipRest} 
                className="p-4 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors disabled:opacity-25 disabled:cursor-not-allowed" 
                disabled={phase !== 'rest'}
                aria-label="Skip rest"
            >
                <SkipIcon className="w-8 h-8 text-slate-300" />
            </button>
        </div>
      )}
    </div>
  );
};