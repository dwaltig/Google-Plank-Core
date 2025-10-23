import React from 'react';
import type { ChallengeDay } from '../types';
import { THIRTY_DAY_CHALLENGE_DATA } from '../constants';
import { CheckIcon } from './icons';

interface ThirtyDayChallengeViewProps {
  progress: number[];
  onDaySelect: (day: ChallengeDay) => void;
}

interface ChallengeDayCardProps {
  day: ChallengeDay;
  isCompleted: boolean;
  onClick: () => void;
}

const ChallengeDayCard: React.FC<ChallengeDayCardProps> = ({ day, isCompleted, onClick }) => {
  const isDisabled = day.isRestDay || isCompleted;

  const baseClasses = "relative w-full aspect-square rounded-lg flex flex-col items-center justify-center p-2 text-center transition-all duration-200";
  const completedClasses = "bg-green-500/20 text-green-300 cursor-default";
  const restClasses = "bg-slate-700 text-slate-400 cursor-not-allowed";
  const availableClasses = "bg-slate-800 hover:bg-slate-700 active:scale-95 cursor-pointer";

  const cardClasses = `${baseClasses} ${
    isCompleted ? completedClasses :
    day.isRestDay ? restClasses :
    availableClasses
  }`;

  return (
    <button onClick={onClick} disabled={isDisabled} className={cardClasses}>
      <span className="absolute top-1 left-2 text-xs font-bold text-slate-500">
        DAY {day.day}
      </span>
      
        {isCompleted ? (
            <CheckIcon className="w-8 h-8 text-green-400" />
        ) : (
            <span className="font-bold text-xl tracking-tight">{day.description}</span>
        )}
    </button>
  );
};


export const ThirtyDayChallengeView: React.FC<ThirtyDayChallengeViewProps> = ({ progress, onDaySelect }) => {
  const completedSet = new Set(progress);

  return (
    <div className="bg-slate-800/50 rounded-lg p-4">
      <div className="grid grid-cols-5 gap-2">
        {THIRTY_DAY_CHALLENGE_DATA.map(day => {
            const isCompleted = completedSet.has(day.day);
            return (
              <ChallengeDayCard
                key={day.day}
                day={day}
                isCompleted={isCompleted}
                onClick={() => onDaySelect(day)}
              />
            );
        })}
      </div>
    </div>
  );
};
