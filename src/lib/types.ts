export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: number;
  personality: string;
  isModerator?: boolean;
}

export interface PersonalityWeight {
  id: string;
  weight: number;
}

export interface AppSettings {
  frequency: number;
  personalities: PersonalityWeight[];
}
