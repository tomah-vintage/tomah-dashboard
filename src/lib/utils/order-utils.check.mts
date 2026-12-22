import assert from 'node:assert';
// Run: node --experimental-strip-types src/lib/utils/order-utils.check.mts
import { summarizeOrders } from './order-utils.ts';
const o = (status: string, type: string, total: string, pays: [string, string, string][] = []) =>
  ({ order_status: status, order_type: type, total_price: total,
     payments: pays.map(([name, amount, st]) => ({ amount, status: st, payment_method: { name } })) }) as any;
const s = summarizeOrders([
  o('DONE', 'DINE_IN', '30000.00', [['QPay', '30000.00', 'COMPLETED']]),
  o('DONE', 'TAKE_OUT', '10000.00', [['Карт', '10000.00', 'COMPLETED'], ['QPay', '5000', 'FAILED']]),
  o('CANCELLED', 'DINE_IN', '99999.00', [['QPay', '99999', 'COMPLETED']]),
]);
assert.equal(s.revenue, 40000);
assert.equal(s.count, 2);
assert.equal(s.aov, 20000);
assert.equal(s.cancelled, 1);
assert.deepEqual(s.payments, [{ label: 'QPay', value: 30000, pct: 75 }, { label: 'Карт', value: 10000, pct: 25 }]);
assert.deepEqual(s.types.map((t) => t.pct), [50, 50]);
assert.equal(summarizeOrders([]).aov, 0);
console.log('ok');
