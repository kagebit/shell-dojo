import { describe, expect, it } from 'vitest';
import { parseSet, setQuery } from '../src/lib/sets';

const ids = ['01-a', '02-b', '04-d', '16-p'];

describe('class sets', () => {
  it('picks the listed challenges, in challenge order and once each', () => {
    expect(parseSet('?set=16,1,4,1', ids)).toEqual(['01-a', '04-d', '16-p']);
    expect(parseSet('?set=01%2C16', ids)).toEqual(['01-a', '16-p']);
  });
  it('ignores what is not the number of an existing challenge', () => {
    expect(parseSet('?set=2,99,3,abc,-1,1e1,016,__proto__', ids)).toEqual(['02-b']);
  });
  it('no set, an empty one or only nonsense means no set', () => {
    for (const q of ['', '?set=', '?other=1', '?set=,,', '?set=<script>']) expect(parseSet(q, ids), q).toEqual([]);
  });
  it('a built link reads back as the same set', () => {
    expect(setQuery(['01-a', '16-p'])).toBe('?set=1,16');
    expect(parseSet(setQuery(['01-a', '16-p']), ids)).toEqual(['01-a', '16-p']);
    expect(setQuery([])).toBe('');
  });
});
