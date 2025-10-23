
import React from 'react';
import type { Session } from '../types';
import { BackIcon } from './icons';

interface HistoryViewProps {
  history: Session[];
  onBack: () => void;
}

const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
};

export const Guide: React.FC<HistoryViewProps> = ({ history, onBack }) => {

    const now = new Date();
    const startOfWeek = getWeekStart(now);
    startOfWeek.setHours(0,0,0,0);

    const weeklySessions = history.filter(s => new Date(s.date) >= startOfWeek);
    const weeklyTotalHold = weeklySessions.reduce((total, session) => {
        return total + (session.protocol.hold * session.protocol.sets);
    }, 0);

    const formatTime = (seconds: number) => {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${min}m ${sec}s`;
    }

  return (
    <div className="bg-slate-800 rounded-lg p-4 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-700 transition-colors">
            <BackIcon className="w-6 h-6 text-slate-400" />
        </button>
        <h2 className="text-2xl font-bold text-blue-300">Workout History</h2>
        <div className="w-8"></div>
      </div>

      <div className="bg-slate-700 rounded-lg p-4 mb-6 text-center">
        <h3 className="text-slate-400 text-sm font-semibold">THIS WEEK'S TOTAL HOLD TIME</h3>
        <p className="text-4xl font-bold text-white mt-1">{formatTime(weeklyTotalHold)}</p>
      </div>

      <h3 className="text-xl font-bold text-slate-300 mb-3">Recent Sessions</h3>
       <div className="space-y-3 max-h-96 overflow-y-auto">
        {history.length > 0 ? history.map(session => (
            <div key={session.id} className="bg-slate-700/50 p-3 rounded-md">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="font-bold">{session.protocol.name}</p>
                        <p className="text-sm text-slate-400">
                            {session.protocol.sets} &times; {session.protocol.hold}s / {session.protocol.rest}s
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-semibold">{new Date(session.date).toLocaleDateString()}</p>
                        <p className="text-xs text-slate-500">{new Date(session.date).toLocaleTimeString()}</p>
                    </div>
                </div>
            </div>
        )) : (
            <p className="text-slate-500 text-center py-4">No sessions completed yet.</p>
        )}
       </div>
    </div>
  );
};
