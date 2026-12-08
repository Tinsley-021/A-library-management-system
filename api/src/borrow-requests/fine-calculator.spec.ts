export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(returnDate.getTime()) ||
    !Number.isFinite(ratePerDay) ||
    ratePerDay < 0
  ) {
    throw new Error('Dates must be valid and ratePerDay must be non-negative.');
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const lateDays = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / millisecondsPerDay),
  );

  return lateDays * ratePerDay;
}
