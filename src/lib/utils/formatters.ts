// App-wide display formats (design/system/README.md § Numbers, Dates). Use these everywhere.

const pad = (n: number) => String(n).padStart(2, '0');
const toDate = (d: string | number | Date) => (d instanceof Date ? d : new Date(d));

/** 12000 or "12000.00" -> "12,000₮" */
export function formatPrice(amount: number | string | null | undefined): string {
	// en-US: always comma thousands, regardless of the browser's mn-MN data
	return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(amount) || 0) + '₮';
}

/** 1284000 -> "1,284,000" (counts, axis labels) */
export function formatNumber(n: number | string | null | undefined): string {
	return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(n) || 0);
}

/** -> "2026.12.20" */
export function formatDate(d: string | number | Date | null | undefined): string {
	if (d == null || d === '') return '';
	const x = toDate(d);
	if (isNaN(x.getTime())) return '';
	return `${x.getFullYear()}.${pad(x.getMonth() + 1)}.${pad(x.getDate())}`;
}

/** -> "14:15" */
export function formatTime(d: string | number | Date | null | undefined): string {
	if (d == null || d === '') return '';
	const x = toDate(d);
	if (isNaN(x.getTime())) return '';
	return `${pad(x.getHours())}:${pad(x.getMinutes())}`;
}

/** Table form: "Өнөөдөр 14:15", "Өчигдөр 09:02", "12.20 14:15", other years "2025.12.20 14:15" */
export function formatDateTime(d: string | number | Date | null | undefined, now = new Date()): string {
	if (d == null || d === '') return '';
	const x = toDate(d);
	if (isNaN(x.getTime())) return '';
	const day = (v: Date) => new Date(v.getFullYear(), v.getMonth(), v.getDate()).getTime();
	const diff = Math.round((day(now) - day(x)) / 86_400_000);
	const time = formatTime(x);
	if (diff === 0) return `Өнөөдөр ${time}`;
	if (diff === 1) return `Өчигдөр ${time}`;
	if (x.getFullYear() === now.getFullYear()) return `${pad(x.getMonth() + 1)}.${pad(x.getDate())} ${time}`;
	return `${formatDate(x)} ${time}`;
}

/** Long form for sentences: "2026 оны 12-р сарын 20" */
export function formatDateLong(d: string | number | Date | null | undefined): string {
	if (d == null || d === '') return '';
	const x = toDate(d);
	if (isNaN(x.getTime())) return '';
	return `${x.getFullYear()} оны ${x.getMonth() + 1}-р сарын ${x.getDate()}`;
}

/** Dish name -> thumbnail initials: "Бууз" -> "Бу" */
export function initials(name: string | null | undefined): string {
	return (name ?? '').trim().slice(0, 2) || '–';
}
