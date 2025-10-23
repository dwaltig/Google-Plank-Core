
import React from 'react';
import type { Protocol } from '../types';
import { PRESETS } from '../constants';
import { PlayIcon } from './icons';

interface ProtocolSelectionProps {
  onStart: (protocol: Protocol) => void;
  customProtocol: Protocol;
  onCustomProtocolChange: (protocol: Protocol) => void;
}

const PresetCard: React.FC<{ protocol: Protocol, onSelect: () => void }> = ({ protocol, onSelect }) => (
    <button onClick={onSelect} className="w-full bg-slate-800 p-4 rounded-lg text-left hover:bg-slate-700 transition-colors active:scale-95">
        <h3 className="text-lg font-bold text-blue-400">{protocol.name}</h3>
        <p className="text-slate-300">{protocol.sets} sets &times; {protocol.hold}s hold / {protocol.rest}s rest</p>
    </button>
);

const CustomInput: React.FC<{label: string, value: number, onChange: (value: number) => void}> = ({ label, value, onChange }) => (
    <div className="flex flex-col">
        <label className="text-sm text-slate-400 mb-1">{label}</label>
        <input 
            type="number"
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value, 10) || 0)}
            className="bg-slate-700 rounded-md p-2 w-full text-center text-lg font-semibold"
            min="1"
        />
    </div>
);

export const ChallengeGrid: React.FC<ProtocolSelectionProps> = ({ onStart, customProtocol, onCustomProtocolChange }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-3 text-slate-300">Presets</h2>
        <div className="space-y-3">
          {PRESETS.map(p => <PresetCard key={p.name} protocol={p} onSelect={() => onStart(p)} />)}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-3 text-slate-300">Custom Protocol</h2>
        <div className="bg-slate-800 p-4 rounded-lg">
            <div className="grid grid-cols-3 gap-3 mb-4">
                <CustomInput label="Hold (s)" value={customProtocol.hold} onChange={v => onCustomProtocolChange({...customProtocol, hold: v})} />
                <CustomInput label="Rest (s)" value={customProtocol.rest} onChange={v => onCustomProtocolChange({...customProtocol, rest: v})} />
                <CustomInput label="Sets" value={customProtocol.sets} onChange={v => onCustomProtocolChange({...customProtocol, sets: v})} />
            </div>
             <button 
                onClick={() => onStart(customProtocol)} 
                className="w-full py-3 bg-blue-600 rounded-lg text-lg font-bold flex items-center justify-center gap-2 hover:bg-blue-500 transition-colors active:scale-95 disabled:bg-slate-600"
                disabled={!customProtocol.hold || !customProtocol.sets}
            >
                Start Custom Workout
             </button>
        </div>
      </div>
    </div>
  );
};
