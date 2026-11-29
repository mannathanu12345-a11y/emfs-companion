import { test, expect } from 'bun:test';
import { canPublish, canEditCatalog, nextRange, bankKey } from './workspace-rules';
test('only pace admins publish tasks', () => { expect(canPublish('pace_admin')).toBe(true); expect(canPublish('batch_admin')).toBe(false); expect(canPublish('super_admin')).toBe(false); expect(canPublish('member')).toBe(false); });
test('only super admins edit global books', () => { expect(canEditCatalog('super_admin')).toBe(true); expect(canEditCatalog('batch_admin')).toBe(false); expect(canEditCatalog('pace_admin')).toBe(false); });
test('next range follows the actual completed pages and stops at book end', () => { expect(nextRange(20, 10, 25)).toEqual({ start: 21, end: 25 }); expect(nextRange(25, 10, 25)).toBeNull(); });
test('bank reuse is isolated by book, pace, and step', () => { expect(bankKey('book', 10, 2)).toBe(bankKey('book', 10, 2)); expect(bankKey('book', 5, 2)).not.toBe(bankKey('book', 10, 2)); });
