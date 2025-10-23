import type { Protocol, ChallengeDay } from './types';

export const PRESETS: Protocol[] = [
  { name: 'Gentle Start', hold: 10, rest: 20, sets: 3 },
  { name: '30/30 Steady', hold: 30, rest: 30, sets: 4 },
  { name: 'Tabata Core', hold: 20, rest: 10, sets: 8 },
];

export const PREPARE_DURATION = 5; // seconds
export const DEFAULT_CUSTOM_PROTOCOL: Protocol = { name: 'Custom', hold: 30, rest: 30, sets: 5 };

export const THIRTY_DAY_CHALLENGE_DATA: ChallengeDay[] = [
  { day: 1, duration: 20, sets: 1, isRestDay: false, description: '20s' },
  { day: 2, duration: 20, sets: 1, isRestDay: false, description: '20s' },
  { day: 3, duration: 25, sets: 1, isRestDay: false, description: '25s' },
  { day: 4, duration: 25, sets: 1, isRestDay: false, description: '25s' },
  { day: 5, duration: 25, sets: 1, isRestDay: false, description: '25s' },
  { day: 6, duration: 0, sets: 0, isRestDay: true, description: 'Rest' },
  { day: 7, duration: 25, sets: 2, isRestDay: false, description: '2x25s' },
  { day: 8, duration: 30, sets: 1, isRestDay: false, description: '30s' },
  { day: 9, duration: 30, sets: 1, isRestDay: false, description: '30s' },
  { day: 10, duration: 30, sets: 1, isRestDay: false, description: '30s' },
  { day: 11, duration: 30, sets: 2, isRestDay: false, description: '2x30s' },
  { day: 12, duration: 35, sets: 1, isRestDay: false, description: '35s' },
  { day: 13, duration: 0, sets: 0, isRestDay: true, description: 'Rest' },
  { day: 14, duration: 35, sets: 1, isRestDay: false, description: '35s' },
  { day: 15, duration: 35, sets: 1, isRestDay: false, description: '35s' },
  { day: 16, duration: 35, sets: 2, isRestDay: false, description: '2x35s' },
  { day: 17, duration: 40, sets: 1, isRestDay: false, description: '40s' },
  { day: 18, duration: 40, sets: 1, isRestDay: false, description: '40s' },
  { day: 19, duration: 0, sets: 0, isRestDay: true, description: 'Rest' },
  { day: 20, duration: 40, sets: 1, isRestDay: false, description: '40s' },
  { day: 21, duration: 40, sets: 2, isRestDay: false, description: '2x40s' },
  { day: 22, duration: 45, sets: 1, isRestDay: false, description: '45s' },
  { day: 23, duration: 45, sets: 1, isRestDay: false, description: '45s' },
  { day: 24, duration: 45, sets: 1, isRestDay: false, description: '45s' },
  { day: 25, duration: 45, sets: 2, isRestDay: false, description: '2x45s' },
  { day: 26, duration: 0, sets: 0, isRestDay: true, description: 'Rest' },
  { day: 27, duration: 50, sets: 1, isRestDay: false, description: '50s' },
  { day: 28, duration: 55, sets: 1, isRestDay: false, description: '55s' },
  { day: 29, duration: 60, sets: 1, isRestDay: false, description: '60s' },
  { day: 30, duration: 60, sets: 2, isRestDay: false, description: '2x60s' },
];
