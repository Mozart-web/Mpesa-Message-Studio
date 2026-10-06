import { createFileRoute } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { toJpeg, toPng } from 'html-to-image';
import { ArrowDownToLine, RotateCcw, MessageSquare, SlidersHorizontal, ChevronRight, Smartphone, CircleCheck, Code2, Check, ImageDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MessagePreview } from '@/components/message-preview';
import { initialDraft, messageText, type MessageDraft, type StatusStyle } from '@/lib/message-draft';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Message Studio — Editable M-PESA Demo' },
    { name: 'description', content: 'Edit transaction details and preview a clearly labeled M-PESA demo message for app development.' },
    { property: 'og:title', content: 'Message Studio — Editable M-PESA Demo' },
    { property: 'og:description', content: 'An editable message workspace with a live development preview.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

function Index() {
  const [draft, setDraft] = useState<MessageDraft>({ ...initialDraft });
  const [tab, setTab] = useState<'details' | 'appearance'>('details');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initialDraft);
  function field(key: Exclude<keyof MessageDraft, 'showCard' | 'showDemoMarker'>, label: string, full = false, numeric = false) {
    return <label className={`editor-field ${full ? 'field-full' : ''}`} key={key}><span>{label}</span><Input value={draft[key]} onChange={e => setDraft(prev => ({ ...prev, [key]: e.target.value }))} inputMode={numeric ? 'decimal' : 'text'} /></label>;
  }
  function exportDraft() {
    const payload = draft.showDemoMarker
      ? { demo: true, disclaimer: 'DEMO · NOT A REAL TRANSACTION', ...draft, message: messageText(draft) }
      : { ...draft, message: messageText(draft) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'message-demo.json'; anchor.click(); URL.revokeObjectURL(url);
    setNotice('Demo exported');
  }
  async function copyMessage() {
    try { await navigator.clipboard.writeText(draft.showDemoMarker ? `DEMO · NOT A REAL TRANSACTION\n${messageText(draft)}` : messageText(draft)); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setNotice('Clipboard unavailable. Use Export JSON instead.'); }
  }
  async function exportImage(format: 'png' | 'jpeg') {
    const preview = previewRef.current;
    if (!preview) return;
    setExporting(true);
    try {
      const options = { pixelRatio: 3, cacheBust: true, skipFonts: true, backgroundColor: '#162126', quality: 0.96 };
      const dataUrl = format === 'png' ? await toPng(preview, options) : await toJpeg(preview, options);
      const anchor = document.createElement('a');
      anchor.download = `mpesa-message-demo.${format === 'png' ? 'png' : 'jpg'}`;
      anchor.href = dataUrl;
      anchor.click();
      setNotice(`${format.toUpperCase()} exported`);
    } catch {
      setNotice('Image export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  }
  return <div className="studio-shell">
    <header className="studio-header"><a href="/" className="brand"><span className="brand-icon"><MessageSquare size={20} /></span>message<span className="brand-light">studio</span><span className="workspace-badge">WORKSPACE</span></a><div className="header-right"><span className="development-label"><span /> Development mode</span><div className="user-avatar">BM</div></div></header>
    <main className="studio-main">
      <div className="breadcrumb">Workspace <ChevronRight size={13} /> Message templates <ChevronRight size={13} /><span>M-PESA</span></div>
      <div className="page-heading"><div><div className="heading-eyebrow">MESSAGE TEMPLATE</div><h1>M-PESA message editor</h1><p>Your reference, ready to make your own.</p></div><div className="page-actions"><Button variant="outline" onClick={() => { setDraft({ ...initialDraft }); setNotice('Template reset'); }}><RotateCcw /> Reset</Button><Button variant="outline" onClick={exportDraft}><ArrowDownToLine /> JSON</Button><DropdownMenu><DropdownMenuTrigger asChild><Button disabled={exporting}><ImageDown />{exporting ? 'Exporting…' : 'Export image'}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => exportImage('png')}>Download PNG</DropdownMenuItem><DropdownMenuItem onSelect={() => exportImage('jpeg')}>Download JPEG</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></div>
      <div className="workspace-grid">
        <section className="editor-pane" aria-label="Message editor">
          <div className="pane-heading"><span><SlidersHorizontal size={18} /> Edit template</span><span className="draft-badge">{dirty ? 'Edited draft' : 'Draft'}</span></div>
          <div className="editor-tabs" role="tablist" aria-label="Editor sections"><Button variant="ghost" role="tab" aria-selected={tab === 'details'} className={tab === 'details' ? 'editor-tab active' : 'editor-tab'} onClick={() => setTab('details')}>Message details</Button><Button variant="ghost" role="tab" aria-selected={tab === 'appearance'} className={tab === 'appearance' ? 'editor-tab active' : 'editor-tab'} onClick={() => setTab('appearance')}>Display & link card</Button></div>
          <div className="editor-content">
            {tab === 'details' ? <><div className="section-heading"><span className="section-number">01</span><h2>Sender & recipient</h2></div><div className="field-grid">{field('sender', 'Sender name')}{field('reference', 'Transaction reference')}{field('recipient', 'Recipient name', true)}</div><div className="section-heading"><span className="section-number">02</span><h2>Transaction details</h2><span className="currency-label">KES</span></div><div className="field-grid">{field('amount', 'Amount sent', false, true)}{field('balance', 'New balance', false, true)}{field('cost', 'Transaction cost', false, true)}{field('limit', 'Daily transaction limit', false, true)}{field('date', 'Transaction date')}{field('time', 'Transaction time')}</div><div className="section-heading"><span className="section-number">03</span><h2>Message link</h2></div><div className="field-grid">{field('link', 'Link URL', true)}</div></> : <><div className="section-heading"><span className="section-number">01</span><h2>Conversation display</h2><Switch aria-label="Show demo marker" checked={draft.showDemoMarker} onCheckedChange={showDemoMarker => setDraft(prev => ({ ...prev, showDemoMarker }))} className="ml-auto" /></div><div className="field-grid">{field('timestamp', 'Message timestamp')}{field('statusTime', 'Status-bar time')}<label className="editor-field field-full"><span>Android status icons</span><Select value={draft.statusStyle} onValueChange={statusStyle => setDraft(prev => ({ ...prev, statusStyle: statusStyle as StatusStyle }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pixel">Google Pixel</SelectItem><SelectItem value="samsung">Samsung Galaxy</SelectItem><SelectItem value="xiaomi">Xiaomi / Redmi</SelectItem><SelectItem value="oneplus">OnePlus</SelectItem></SelectContent></Select></label><label className="editor-field field-full"><span>Demo marker (turn off for production)</span><Select value={draft.showDemoMarker ? 'on' : 'off'} onValueChange={v => setDraft(prev => ({ ...prev, showDemoMarker: v === 'on' }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="on">Show DEMO watermark</SelectItem><SelectItem value="off">Hidden — production ready</SelectItem></SelectContent></Select></label>{field('footer', 'Footer text', true)}</div><div className="section-heading"><span className="section-number">02</span><h2>Link card</h2><Switch aria-label="Show link card" checked={draft.showCard} onCheckedChange={showCard => setDraft(prev => ({ ...prev, showCard }))} className="ml-auto" /></div><div className="field-grid">{field('cardTitle', 'Card title')}{field('cardDomain', 'Display domain')}</div></>}
          </div>
          <div className="editor-bottom"><span><CircleCheck size={15} />{dirty ? 'Preview updated' : 'Ready to edit'}</span><Button variant="ghost" size="sm" onClick={copyMessage}>{copied ? <Check /> : <Code2 />}{copied ? 'Copied' : 'Copy message'}</Button></div>
        </section>
        <section className="preview-pane" aria-label="Preview"><div className="preview-heading"><span><Smartphone size={17} /> Live preview</span><span className="live-badge"><span /> Live</span></div><div className="preview-stage"><MessagePreview ref={previewRef} draft={draft} /></div><div className="preview-caption"><span className="demo-pill">DEMO</span><span>M-PESA · Message preview</span></div></section>
      </div>
      <footer className="workspace-footer"><span>Message Studio <span className="footer-dot">·</span> Development workspace</span><span role="status">{notice || 'No real messages or transactions'}</span></footer>
    </main>
  </div>;
}
