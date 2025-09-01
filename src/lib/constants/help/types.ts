export interface HelpContent {
  title: string;
  content: string;
  links?: Array<{
    text: string;
    url: string;
  }>;
}

export type HelpContentMap = Record<string, HelpContent>; 