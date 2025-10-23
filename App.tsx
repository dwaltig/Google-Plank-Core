import React, { useState, useEffect, useCallback } from 'react';
import { ChallengeGrid } from './components/ChallengeGrid';
import { ThirtyDayChallengeView } from './components/ThirtyDayChallengeView';
import { TimerView } from './components/TimerView';
import { Guide } from './components/Guide';
import { HistoryIcon } from './components/icons';
import type { Protocol, Session, ChallengeDay } from './types';
import { DEFAULT_CUSTOM_PROTOCOL } from './constants';

// --- LocalStorage Helpers ---

const getStoredData = <T,>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (error) {
    console.error(`Failed to parse ${key} from localStorage`, error);
    return defaultValue;
  }
};

const storeData = <T,>(key: string, data: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Failed to save ${key} to localStorage`, error);
  }
};

const App: React.FC = () => {
  const [view, setView] = useState<'protocol' | 'timer' | 'history'>('protocol');
  const [mode, setMode] = useState<'timer' | 'challenge'>('timer');
  const [currentProtocol, setCurrentProtocol] = useState<Protocol | null>(null);

  // State for Interval Timer
  const [customProtocol, setCustomProtocol] = useState<Protocol>(() => getStoredData('plankTimerCustomProtocol', DEFAULT_CUSTOM_PROTOCOL));
  
  // State for History
  const [history, setHistory] = useState<Session[]>(() => getStoredData('plankTimerHistory', []));

  // State for 30-Day Challenge
  const [challengeProgress, setChallengeProgress] = useState<number[]>(() => getStoredData('plankChallengeProgress', []));

  useEffect(() => {
    storeData('plankTimerHistory', history);
  }, [history]);

  useEffect(() => {
    storeData('plankTimerCustomProtocol', customProtocol);
  }, [customProtocol]);

  useEffect(() => {
    storeData('plankChallengeProgress', challengeProgress);
  }, [challengeProgress]);

  const handleStartWorkout = (protocol: Protocol) => {
    setCurrentProtocol(protocol);
    setView('timer');
  };

  const handleStartChallengeDay = (day: ChallengeDay) => {
    if (day.isRestDay) return;
    const protocol: Protocol = {
      name: `Challenge Day ${day.day}`,
      hold: day.duration,
      rest: day.sets > 1 ? 10 : 0, // Add 10s rest for multi-set days
      sets: day.sets,
    };
    handleStartWorkout(protocol);
  };

  const handleSessionComplete = (protocol: Protocol) => {
    const newSession: Session = {
      id: new Date().toISOString(),
      date: new Date().toISOString(),
      protocol,
    };
    setHistory(prevHistory => [newSession, ...prevHistory]);

    // Check if it was a challenge day and update progress
    if (protocol.name.startsWith('Challenge Day')) {
      const dayNumber = parseInt(protocol.name.split(' ')[2], 10);
      if (dayNumber) {
        setChallengeProgress(prev => [...new Set([...prev, dayNumber])].sort((a, b) => a - b));
      }
    }
    
    setView('protocol');
  };

  const handleBack = () => {
    setView('protocol');
  };

  const renderProtocolView = () => (
    <>
      <div className="flex items-center justify-center bg-slate-800 p-1 rounded-full mb-6">
        <button 
            onClick={() => setMode('timer')}
            className={`w-1/2 py-2 rounded-full font-semibold transition-colors ${mode === 'timer' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
        >
            Interval Timer
        </button>
        <button 
            onClick={() => setMode('challenge')}
            className={`w-1/2 py-2 rounded-full font-semibold transition-colors ${mode === 'challenge' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
        >
            30-Day Challenge
        </button>
      </div>
      {mode === 'timer' ? (
        <ChallengeGrid
          onStart={handleStartWorkout}
          customProtocol={customProtocol}
          onCustomProtocolChange={setCustomProtocol}
        />
      ) : (
        <ThirtyDayChallengeView
          progress={challengeProgress}
          onDaySelect={handleStartChallengeDay}
        />
      )}
    </>
  );

  const renderView = () => {
    switch (view) {
      case 'timer':
        return <TimerView protocol={currentProtocol!} onBack={handleBack} onComplete={handleSessionComplete} />;
      case 'history':
        return <Guide history={history} onBack={handleBack} />;
      case 'protocol':
      default:
        return renderProtocolView();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans p-4 flex flex-col items-center">
      <div className="w-full max-w-md mx-auto">
        <header className="text-center my-6 relative">
          <h1 className="text-4xl font-bold text-blue-400">Plank & Core</h1>
          <h2 className="text-5xl font-extrabold tracking-tight">Interval Timer</h2>
          {view === 'protocol' && (
            <button
              onClick={() => setView('history')}
              className="absolute top-0 right-0 p-2 text-slate-400 hover:text-blue-400 transition-colors"
              aria-label="View workout history"
            >
              <HistoryIcon className="w-8 h-8" />
            </button>
          )}
        </header>

        <main>
          {renderView()}
        </main>
        
        <footer className="text-center text-slate-500 mt-8">
            <p>Focus on form, breathe, and hold strong!</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
