import { formatCallDate, formatDuration, formatWishDate } from '../src/theme';

describe('theme formatters', () => {
  it('formats call durations with two digits', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(7)).toBe('00:07');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(3661)).toBe('61:01');
  });

  it('uses a friendly date for valid ISO values', () => {
    expect(formatWishDate('2026-12-18T12:00:00.000Z')).toMatch(/Dec 18|Dec 17/);
    expect(formatCallDate('not-a-date')).toBe('Just now');
  });
});
