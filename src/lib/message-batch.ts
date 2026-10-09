import { messageText, type MessageDraft } from './message-draft';

export type BatchRow = { sender: string; amount: string; date: string };

export function createMessageBatch(base: MessageDraft, rows: BatchRow[]): MessageDraft[] {
  if (rows.length < 1 || rows.length > 50) throw new Error('Use between 1 and 50 messages.');
  return rows.map((row, index) => {
    const amount = Number(row.amount);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(row.date);
    const parsed = new Date(`${row.date}T12:00:00Z`);
    if (!row.sender.trim() || !Number.isFinite(amount) || amount <= 0 || !match || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== row.date) {
      throw new Error(`Message ${index + 1}: enter a sender, a positive amount, and a valid date.`);
    }
    return {
      ...base, sender: row.sender.trim(), amount: amount.toFixed(2),
      date: `${parsed.getUTCDate()}/${parsed.getUTCMonth() + 1}/${String(parsed.getUTCFullYear()).slice(2)}`,
      timestamp: `${row.date} · ${base.time}`,
      reference: `DEMO${String(index + 1).padStart(6, '0')}`,
      showDemoMarker: true,
    };
  });
}

export function serializeMessageBatch(drafts: MessageDraft[]) {
  return { demo: true, disclaimer: 'DEMO · NOT A REAL TRANSACTION', messages: drafts.map(draft => ({ ...draft, showDemoMarker: true, message: messageText(draft) })) };
}