import assert from 'node:assert';
// Run: node --experimental-strip-types src/lib/utils/formatters.check.mts
import * as f from './formatters.ts';
const now = new Date(2026, 11, 20, 15, 0);
assert.equal(f.formatPrice('12000.00'), '12,000₮');
assert.equal(f.formatPrice(1284000), '1,284,000₮');
assert.equal(f.formatDate(new Date(2026, 11, 20)), '2026.12.20');
assert.equal(f.formatDateTime(new Date(2026, 11, 20, 14, 15), now), 'Өнөөдөр 14:15');
assert.equal(f.formatDateTime(new Date(2026, 11, 19, 9, 2), now), 'Өчигдөр 09:02');
assert.equal(f.formatDateTime(new Date(2026, 11, 1, 9, 2), now), '12.01 09:02');
assert.equal(f.formatDateTime(new Date(2025, 0, 1, 9, 2), now), '2025.01.01 09:02');
assert.equal(f.formatDateLong(new Date(2026, 11, 20)), '2026 оны 12-р сарын 20');
assert.equal(f.initials('Бууз'), 'Бу');
console.log('ok');
