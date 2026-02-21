
export interface VisualMarker {
  x: number;
  y: number;
  label?: string;
  color: string;
}

export interface LinePath {
  path: string;
  color: string;
  name: string;
  description: string;
  significance: string;
}

export interface FingerAnalysis {
  name: string;
  tips: string;
  meaning: string;
}

export interface FingerTip {
  x: number;
  y: number;
  name: string;
  color: string;
}

export interface PalmAnalysis {
  error?: string;
  lines: {
    life: LinePath;
    heart: LinePath;
    head: LinePath;
    fate: LinePath;
    sun: LinePath;
    minor: LinePath[];
  };
  mounts: {
    name: string;
    status: string;
    meaning: string;
    x: number;
    y: number;
    color: string;
  }[];
  dots: {
    x: number;
    y: number;
    significance: string;
    color: string;
  }[];
  fingers: FingerAnalysis[];
  fingerTips: FingerTip[];
  general: {
    past: string;
    present: string;
    future: string;
    happiness: string;
    challenges: string;
    marriage: string;
    business: string;
    education: string;
    health: string;
    illness: string;
    children: string;
    age: string;
    personality: string;
    spirituality: string;
    travel: string;
    socialLife: string;
    gemstoneGuidance: string; // New Section
    luckAndNumbers: string; // New Section
    warnings: string; // New Section
  };
  recommendations: {
    luckyColors: string[];
    ringStone: string;
    ringStoneDetails: {
      significance: string;
      properties: string;
      suitabilityReason: string;
    };
    zodiacSign: string;
    planet: string;
    bestDay: string;
    badDay: string;
    badDayReason: string;
    clothingStyle: string;
    friendsType: string;
    luckyNumbers: string[]; // Added numbers
  };
}

export enum AppState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT'
}
