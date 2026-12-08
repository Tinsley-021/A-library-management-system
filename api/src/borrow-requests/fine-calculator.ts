/**
 * Calculates a fine using whole late calendar days.
 * Amount is rounded to two decimal places.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a non-negative finite number');
  }

  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    throw new TypeError('dueDate and returnDate must be valid dates');
  }

  const lateMilliseconds = returned.getTime() - due.getTime();
  if (lateMilliseconds <= 0) return 0;

  const lateDays = Math.ceil(lateMilliseconds / (24 * 60 * 60 * 1000));
  return Math.round(lateDays * ratePerDay * 100) / 100;
}
