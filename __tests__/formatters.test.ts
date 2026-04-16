import {parseDomain, relativeTime, faviconUrl} from '../src/features/articles/utils/formatters';

describe('parseDomain', () => {
  it('strips www prefix', () => {
    expect(parseDomain('https://www.example.com/article')).toBe('example.com');
  });

  it('returns hostname without www', () => {
    expect(parseDomain('https://news.ycombinator.com/item?id=123')).toBe(
      'news.ycombinator.com',
    );
  });

  it('handles plain domain', () => {
    expect(parseDomain('https://github.com')).toBe('github.com');
  });

  it('returns original string on invalid URL', () => {
    expect(parseDomain('not-a-url')).toBe('not-a-url');
  });
});

describe('relativeTime', () => {
  const now = Math.floor(Date.now() / 1000);

  it('returns "just now" for recent timestamps', () => {
    expect(relativeTime(now - 30)).toBe('just now');
  });

  it('returns minutes for sub-hour timestamps', () => {
    expect(relativeTime(now - 90)).toBe('1m ago');
    expect(relativeTime(now - 3000)).toBe('50m ago');
  });

  it('returns hours for sub-day timestamps', () => {
    expect(relativeTime(now - 7200)).toBe('2h ago');
  });

  it('returns days for older timestamps', () => {
    expect(relativeTime(now - 172800)).toBe('2d ago');
  });
});

describe('faviconUrl', () => {
  it('builds correct google favicon URL', () => {
    const url = faviconUrl('https://github.com/user/repo');
    expect(url).toBe(
      'https://www.google.com/s2/favicons?domain=github.com&sz=64',
    );
  });
});
