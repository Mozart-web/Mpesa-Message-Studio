import { useState } from 'react';
import { Layers, Plus, Trash2, ArrowDownToLine, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createMessageBatch, serializeMessageBatch, type BatchRow } from '@/lib/message-batch';
import type { MessageDraft } from '@/lib/message-draft';

export function MessageBatch({ draft, onPreview }: { draft: MessageDraft; onPreview: (draft: MessageDraft) => void }) {
  const [rows, setRows] = useState<BatchRow[]>([
    { sender: 'Demo Sender 1', amount: '70.00', date: '2026-10-05' },
    { sender: 'Demo Sender 2', amount: '125.00', date: '2026-10-06' },
    { sender: 'Demo Sender 3', amount: '250.00', date: '2026-10-07' },
  ]);
  const [messages, setMessages] = useState<MessageDraft[]>([]);
  const [error, setError] = useState('');
  function update(index: number, key: keyof BatchRow, value: string) {
    setRows(previous => previous.map((row, i) => i === index ? { ...row, [key]: value } : row));
    setMessages([]); setError('');
  }
  function generate() {
    try { const result = createMessageBatch(draft, rows); setMessages(result); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not generate messages.'); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(serializeMessageBatch(messages), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'demo-message-batch.json'; a.click(); URL.revokeObjectURL(url);
  }
  return <section className="batch-pane" aria-label="Batch generator">
    <div className="pane-heading"><span><Layers size={18} /> Batch generator</span><span className="draft-badge">DEMO ONLY</span></div>
    <div className="batch-body">
      {rows.map((row, i) => <div className="batch-row" key={i}>
        <label className="editor-field"><span>Sender {i + 1}</span><Input aria-label={`Batch sender ${i + 1}`} value={row.sender} onChange={e => update(i, 'sender', e.target.value)} maxLength={60} /></label>
        <label className="editor-field"><span>Amount (KES)</span><Input aria-label={`Batch amount ${i + 1}`} type="number" min="0.01" step="0.01" value={row.amount} onChange={e => update(i, 'amount', e.target.value)} /></label>
        <label className="editor-field"><span>Date</span><Input aria-label={`Batch date ${i + 1}`} type="date" value={row.date} onChange={e => update(i, 'date', e.target.value)} /></label>
        <Button size="icon" variant="ghost" title="Remove message" aria-label={`Remove message ${i + 1}`} disabled={rows.length === 1} onClick={() => { setRows(rows.filter((_, index) => index !== i)); setMessages([]); }}><Trash2 /></Button>
      </div>)}
      <div className="review-actions"><Button variant="outline" disabled={rows.length >= 50} onClick={() => { setRows([...rows, { sender: `Demo Sender ${rows.length + 1}`, amount: String((rows.length + 1) * 100), date: rows.at(-1)?.date ?? '2026-10-09' }]); setMessages([]); }}><Plus /> Add message</Button><Button onClick={generate}><Layers /> Generate batch</Button>{messages.length > 0 && <Button variant="outline" onClick={download}><ArrowDownToLine /> Batch JSON</Button>}</div>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {messages.length > 0 && <div className="batch-results" aria-label="Generated demo messages">{messages.map((message, i) => <div className="batch-result" key={message.reference}><span><strong>{message.sender}</strong> · KES {message.amount} · {message.date}</span><Button variant="ghost" size="sm" aria-label={`Preview message ${i + 1}`} onClick={() => onPreview(message)}><Eye /> Preview</Button></div>)}</div>}
    </div>
  </section>;
}