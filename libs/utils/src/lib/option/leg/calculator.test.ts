import { getDTE } from './calculator';

test('getDTE', () => {
    expect(getDTE('2020-01-01')).toBe(0);
});
