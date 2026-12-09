import { Product } from '../types/clinic';

export type OfferCadence = 'daily' | 'seasonal';

export function isProductOnOffer(product: Product): boolean {
  return Boolean(
    product.isOnSale ||
      (product.originalPriceYER !== undefined && product.originalPriceYER > product.priceYER)
  );
}

export function resolveOfferCadence(product: Product): OfferCadence {
  return product.offerCadence === 'daily' ? 'daily' : 'seasonal';
}

export function getDaysRemaining(expiresAt?: string): number | null {
  if (!expiresAt) return null;
  const end = new Date(`${expiresAt}T23:59:59`);
  if (Number.isNaN(end.getTime())) return null;
  const now = new Date();
  const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function getEndOfDayCountdown(nowDate: Date = new Date()): {
  hours: string;
  minutes: string;
  seconds: string;
  formatted: string;
} {
  const endOfDay = new Date(nowDate);
  endOfDay.setHours(23, 59, 59, 999);
  const diffSec = Math.max(0, Math.floor((endOfDay.getTime() - nowDate.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  const hours = String(h).padStart(2, '0');
  const minutes = String(m).padStart(2, '0');
  const seconds = String(s).padStart(2, '0');
  return {
    hours,
    minutes,
    seconds,
    formatted: `${hours}:${minutes}:${seconds}`,
  };
}
