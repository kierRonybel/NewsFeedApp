export interface Story {
  id: number;
  title: string;
  url: string;
  by: string;
  score: number;
  time: number;
  type: string;
}

export type SortMode = 'score' | 'time';
