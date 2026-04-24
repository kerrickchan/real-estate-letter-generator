export interface LetterInput {
  address: string;
  transcript: string;
  competitorInfo: string;
}

export interface ScrapedContent {
  title?: string;
  price?: string;
  description?: string;
  features?: string[];
  rawText: string;
}

export interface GenerateLetterResponse {
  letter: string;
  success: boolean;
  error?: string;
}
