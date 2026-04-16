import {Story} from '../types';

const BASE_URL = 'https://hacker-news.firebaseio.com/v0';

export async function fetchTopStoryIds(): Promise<number[]> {
  const response = await fetch(`${BASE_URL}/topstories.json`);
  if (!response.ok) {
    throw new Error(`Failed to fetch top stories: ${response.status}`);
  }
  const ids: number[] = await response.json();
  return ids.slice(0, 20);
}

export async function fetchItem(id: number): Promise<Story | null> {
  const response = await fetch(`${BASE_URL}/item/${id}.json`);
  if (!response.ok) {
    return null;
  }
  return response.json();
}

export async function fetchTopStories(): Promise<Story[]> {
  const ids = await fetchTopStoryIds();
  const items = await Promise.all(ids.map(id => fetchItem(id)));
  return items.filter(
    (item): item is Story =>
      item !== null && item.type === 'story' && Boolean(item.url),
  );
}
