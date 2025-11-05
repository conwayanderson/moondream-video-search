export interface Caption {
  timestamp: number;
  text: string;
  frameIndex: number;
}

export interface SearchResult {
  caption: Caption;
  matches: string[];
}

export interface AnnotationJob {
  id: string;
  prompt: string;
  frequency: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  results: Caption[];
}

