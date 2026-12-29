/**
 * Helpers for running before a pending database change has been applied: the site keeps working
 * without the new columns and starts using them as soon as the migration is run.
 */
export const missingColumn = (e: { code?: string; message?: string } | null | undefined) =>
  !!e && (e.code === '42703' || e.code === 'PGRST204' || /column .* does not exist|Could not find the .* column/i.test(e.message ?? ''));
export const withoutDetails = <T extends { details?: unknown; product_type?: string }>(row: T) => {
  const { details: _d, ...rest } = row;
  return rest;
};
