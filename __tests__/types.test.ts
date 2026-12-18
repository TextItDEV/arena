import { DELAY_OPTIONS, getScenario, SCENARIOS, WISH_CATEGORIES } from '../src/data/types';

describe('Santa Call content model', () => {
  it('ships three polished scenarios with three local clips each', () => {
    expect(SCENARIOS).toHaveLength(3);
    expect(SCENARIOS.map((scenario) => scenario.id)).toEqual(['classic', 'good-list', 'north-pole']);
    SCENARIOS.forEach((scenario) => expect(scenario.clips).toHaveLength(3));
    expect(getScenario('north-pole').title).toBe('North Pole update');
  });

  it('exposes only the supported delay choices and wish categories', () => {
    expect(DELAY_OPTIONS.map((option) => option.seconds)).toEqual([0, 10, 30, 60]);
    expect(WISH_CATEGORIES).toContain('Experiences');
    expect(WISH_CATEGORIES).toContain('Other');
  });
});
