import { describe, expect, it } from 'vitest';
import { initialDraft } from './message-draft';
import { createMessageBatch, serializeMessageBatch } from './message-batch';

describe('demo batches', () => {
  it('varies sender, amount and date without mutating the active draft', () => {
    const base = { ...initialDraft, showDemoMarker: false };
    const result = createMessageBatch(base, [{ sender: 'Alice', amount: '10', date: '2026-10-05' }, { sender: 'Bob', amount: '25.50', date: '2026-10-06' }]);
    expect(result.map(r => r.sender)).toEqual(['Alice', 'Bob']);
    expect(result.map(r => r.amount)).toEqual(['10.00', '25.50']);
    expect(result.map(r => r.date)).toEqual(['5/10/26', '6/10/26']);
    expect(result.every(r => r.showDemoMarker && r.reference.startsWith('DEMO'))).toBe(true);
    expect(base.showDemoMarker).toBe(false);
    expect(serializeMessageBatch(result).demo).toBe(true);
  });
  it('rejects invalid dates, amounts, empty senders and oversized batches', () => {
    for (const row of [{ sender: '', amount: '5', date: '2026-10-05' }, { sender: 'Alice', amount: '-1', date: '2026-10-05' }, { sender: 'Alice', amount: '5', date: '2026-02-30' }]) {
      expect(() => createMessageBatch(initialDraft, [row])).toThrow();
    }
    expect(() => createMessageBatch(initialDraft, [])).toThrow();
    expect(() => createMessageBatch(initialDraft, Array(51).fill({ sender: 'Demo', amount: '5', date: '2026-10-05' }))).toThrow();
  });
});