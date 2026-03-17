export interface RCSSuggestion {
  text: string;
  action: string;
}

export interface RCSCardData {
  title: string;
  description: string;
  mediaUrl: string;
  suggestions: RCSSuggestion[];
}

export interface RCSPayload {
  senderName: string;
  verified: boolean;
  avatarUrl: string;
  type: 'Single Card' | 'Carousel';
  cards: RCSCardData[];
  globalSuggestions?: RCSSuggestion[];
}

