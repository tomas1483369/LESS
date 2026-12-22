import { describe, expect, it } from '@jest/globals';

import { shiftMonth } from '../dates';

describe('shiftMonth', () => {
  it('avanza y retrocede cruzando años', () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
    expect(shiftMonth({ year: 2026, month: 5 }, -14)).toEqual({ year: 2025, month: 3 });
  });
});
