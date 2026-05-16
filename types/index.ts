export interface MoodColor {
  name: string;
  hex: string;
  role: 'primary' | 'secondary' | 'accent' | 'background' | 'text';
  usage: string;
}

export interface MoodTypography {
  category: 'Display' | 'Body' | 'Accent' | 'Caption';
  name: string;
  style: string;
  googleFont: string | null;
  usage: string;
  rationale: string;
}

export interface MoodMedium {
  types: string[];
  surfaces: string[];
  feel: string;
}

export interface MoodIdea {
  category: string;
  title: string;
  description: string;
  why: string;
}

export interface MoodBoardData {
  theme: string;
  tagline: string;
  description: string;
  medium: MoodMedium;
  colors: MoodColor[];
  typography: MoodTypography[];
  imagePrompts: string[];
  ideas: MoodIdea[];
  generatedImages?: string[];
}

export interface UploadedImage {
  preview: string;
  data: string;
  mediaType: string;
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}
