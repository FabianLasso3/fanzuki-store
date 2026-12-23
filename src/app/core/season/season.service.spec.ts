import { isChristmasSeason } from './season.service';

describe('isChristmasSeason', () => {
  it('está activa en diciembre y hasta el 6 de enero (hora de Colombia)', () => {
    expect(isChristmasSeason(new Date('2026-12-01T12:00:00-05:00'))).toBe(true);
    expect(isChristmasSeason(new Date('2027-01-06T20:00:00-05:00'))).toBe(true);
  });

  it('se apaga el 7 de enero y el resto del año', () => {
    expect(isChristmasSeason(new Date('2027-01-07T08:00:00-05:00'))).toBe(false);
    expect(isChristmasSeason(new Date('2026-11-30T20:00:00-05:00'))).toBe(false);
  });
});
