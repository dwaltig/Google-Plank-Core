export interface Protocol {
  name: string;
  hold: number;
  rest: number;
  sets: number;
}

export interface Session {
  id: string;
  date: string; // ISO string
  protocol: Protocol;
}

export interface ChallengeDay {
  day: number;
  duration: number; // In seconds. 0 for rest days.
  sets: number;
  isRestDay: boolean;
  description: string; // e.g. "20s", "2x25s", "Rest"
}
