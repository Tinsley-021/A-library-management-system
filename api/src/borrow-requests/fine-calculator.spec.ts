import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-10T12:00:00.000Z');

  it('returns zero for on-time returns', () => {
    expect(calculateFine(
      dueDate,
      new Date('2026-01-10T12:00:00.000Z'),
      1.5,
    )).toBe(0);
  });

  it('calculates a fine for late returns', () => {
    expect(calculateFine(
      dueDate,
      new Date('2026-01-12T12:00:00.000Z'),
      1.5,
    )).toBe(3);
  });
});
