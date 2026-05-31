export type StockStatus = 'aman' | 'menipis' | 'kritis';

export function resolveStockStatus(
  quantity: number,
  minimumStock: number,
  maximumStock?: number | null,
): StockStatus {
  if (quantity <= minimumStock) {
    return 'kritis';
  }

  if (maximumStock != null && maximumStock > 0) {
    const threshold = Math.ceil(maximumStock * 0.2);
    if (quantity <= threshold) {
      return 'menipis';
    }
  } else if (quantity <= minimumStock + Math.ceil(minimumStock * 0.2)) {
    return 'menipis';
  }

  return 'aman';
}
