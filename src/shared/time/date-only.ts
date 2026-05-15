import type { BatchStatus } from '@/modules/inventory/domain/stock';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDateOnly(value: string): boolean {
    const match = ISO_DATE_PATTERN.exec(value);
    if (!match) {
        return false;
    }

    const year = Number(match[1]!);
    const month = Number(match[2]!);
    const day = Number(match[3]!);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

export function getTodayIsoDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function compareIsoDates(left: string, right: string): number {
    return toUtcDateOnlyTime(left) - toUtcDateOnlyTime(right);
}

export function isFutureIsoDate(value: string): boolean {
    return isIsoDateOnly(value) && compareIsoDates(value, getTodayIsoDate()) > 0;
}

export function getBatchStatus(expiresAt: string): BatchStatus {
    return compareIsoDates(expiresAt, getTodayIsoDate()) >= 0 ? 'VALIDO' : 'VENCIDO';
}

function toUtcDateOnlyTime(value: string): number {
    const match = ISO_DATE_PATTERN.exec(value);
    if (!match || !isIsoDateOnly(value)) {
        throw new Error(`Invalid ISO date: ${value}`);
    }

    return Date.UTC(Number(match[1]!), Number(match[2]!) - 1, Number(match[3]!));
}
