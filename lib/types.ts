export type HighlightColor = 'red' | 'blue' | 'yellow' | 'gray' | 'green';

export type HighlightType =
  | 'aggressive'
  | 'pressure'
  | 'calm'
  | 'rational'
  | 'appeasing'
  | 'tentative'
  | 'perfunctory'
  | 'evasive'
  | 'sincere'
  | 'positive';

export interface HighlightItem {
  id?: string;
  text: string;
  type: HighlightType;
  color?: HighlightColor;
  tone?: string;
  tone_analysis?: string;
  subtext: string;
  matched?: boolean;
}

export interface ReplySuggestion {
  style: string;
  style_icon?: string;
  content: string;
  scenario: string;
  color?: 'emerald' | 'indigo' | 'amber' | string;
}

export interface AnalysisResult {
  thinking_steps?: string[];
  overall_intent: {
    summary: string;
    risk: boolean;
    risk_type?: string;
    raw_text?: string;
  };
  highlights: HighlightItem[];
  reply_suggestions: ReplySuggestion[];
  keywords: string[];
}

export interface FreeChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface RecognitionMeta {
  messageCount: number;
  imageCount: number;
  fromScreenshot: boolean;
}

export type AppPhase = 'input' | 'analyzing' | 'result';
