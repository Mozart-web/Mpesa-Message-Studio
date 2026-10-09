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
import { MessageBatch } from '@/components/message-batch';
import { initialDraft, messageText, type MessageDraft, type StatusStyle, type StatusFont } from '@/lib/message-draft';
import { DEVICE_STYLES, STATUS_FONTS, getFontEmbedCSS } from '@/lib/phone-fonts';
import { reviewVisualMatch } from '@/lib/visual-review.functions';
import { Sparkles, Upload } from 'lucide-react';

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
  const [batchPreview, setBatchPreview] = useState(false);
  const activeDraft = batchPreview ? { ...draft, showDemoMarker: true } : draft;
  const [tab, setTab] = useState<'details' | 'appearance'>('details');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [lastExport, setLastExport] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [review, setReview] = useState<{ state: 'idle' | 'loading' | 'done' | 'error'; text: string }>({ state: 'idle', text: '' });
  async function captureOptions(pixelRatio: number) {
    await document.fonts.ready;
    let fontEmbedCSS: string | undefined;
    try { fontEmbedCSS = await getFontEmbedCSS(); } catch { /* fall back to system fonts */ }
    const backgroundColor = previewRef.current ? getComputedStyle(previewRef.current).backgroundColor : undefined;
    return { pixelRatio, cacheBust: true, skipFonts: !fontEmbedCSS, ...(fontEmbedCSS ? { fontEmbedCSS } : {}), ...(backgroundColor ? { backgroundColor } : {}), quality: 0.96 };
  }
  async function runReview() {
    const preview = previewRef.current;
    if (!preview || !lastExport) return;
    setReview({ state: 'loading', text: '' });
    try {
      const live = uploadedPreview ?? await toPng(preview, await captureOptions(1));
      const res = await reviewVisualMatch({ data: { preview: live, exported: lastExport, device: DEVICE_STYLES[draft.statusStyle].label, font: STATUS_FONTS[draft.statusFont].family } });
      setReview(res.ok ? { state: 'done', text: res.review } : { state: 'error', text: res.error });
    } catch { setReview({ state: 'error', text: 'Could not run the AI check. Please try again.' }); }
  }
  function uploadExport(file?: File, isPreview = false) {
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 8_000_000) { setNotice('Choose a PNG or JPEG smaller than 8 MB.'); return; }
    const fr = new FileReader(); fr.onload = () => { if (isPreview) setUploadedPreview(fr.result as string); else setLastExport(fr.result as string); setReview({ state: 'idle', text: '' }); }; fr.readAsDataURL(file);
  }
  const dirty = JSON.stringify(draft) !== JSON.stringify(initialDraft);
  function field(key: Exclude<keyof MessageDraft, 'showCard' | 'showDemoMarker' | 'statusStyle' | 'statusFont'>, label: string, full = false, numeric = false) {
    return <label className={`editor-field ${full ? 'field-full' : ''}`} key={key}><span>{label}</span><Input value={draft[key]} onChange={e => setDraft(prev => ({ ...prev, [key]: e.target.value }))} inputMode={numeric ? 'decimal' : 'text'} /></label>;
  }
  function exportDraft() {
    const payload = activeDraft.showDemoMarker
      ? { demo: true, disclaimer: 'DEMO · NOT A REAL TRANSACTION', ...activeDraft, message: messageText(activeDraft) }
      : { ...activeDraft, message: messageText(activeDraft) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'message-demo.json'; anchor.click(); URL.revokeObjectURL(url);
    setNotice('Demo exported');
  }
  async function copyMessage() {
    try { await navigator.clipboard.writeText(activeDraft.showDemoMarker ? `DEMO · NOT A REAL TRANSACTION\n${messageText(activeDraft)}` : messageText(activeDraft)); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setNotice('Clipboard unavailable. Use Export JSON instead.'); }
  }
  async function exportImage(format: 'png' | 'jpeg') {
    const preview = previewRef.current;
    if (!preview) return;
    setExporting(true);
    try {
      const options = await captureOptions(format === 'png' ? 1 : 3);
      const dataUrl = format === 'png' ? await toPng(preview, options) : await toJpeg(preview, options);
      const anchor = document.createElement('a');
      anchor.download = `mpesa-message-demo.${format === 'png' ? 'png' : 'jpg'}`;
      anchor.href = dataUrl;
      anchor.click();
      setLastExport(dataUrl);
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
      <div className="page-heading"><div><div className="heading-eyebrow">MESSAGE TEMPLATE</div><h1>M-PESA message editor</h1><p>Your reference, ready to make your own.</p></div><div className="page-actions"><Button variant="outline" onClick={() => { setDraft({ ...initialDraft }); setBatchPreview(false); setNotice('Template reset'); }}><RotateCcw /> Reset</Button><Button variant="outline" onClick={exportDraft}><ArrowDownToLine /> JSON</Button><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" disabled={exporting}><ImageDown />JPEG</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => exportImage('jpeg')}>Download JPEG (3× quality)</DropdownMenuItem></DropdownMenuContent></DropdownMenu><Button disabled={exporting} onClick={() => exportImage('png')}><ImageDown />{exporting ? 'Downloading…' : 'Download image'}</Button></div></div>
      <div className="workspace-grid">
        <section className="editor-pane" aria-label="Message editor">
          <div className="pane-heading"><span><SlidersHorizontal size={18} /> Edit template</span><span className="draft-badge">{dirty ? 'Edited draft' : 'Draft'}</span></div>
          <div className="editor-tabs" role="tablist" aria-label="Editor sections"><Button variant="ghost" role="tab" aria-selected={tab === 'details'} className={tab === 'details' ? 'editor-tab active' : 'editor-tab'} onClick={() => setTab('details')}>Message details</Button><Button variant="ghost" role="tab" aria-selected={tab === 'appearance'} className={tab === 'appearance' ? 'editor-tab active' : 'editor-tab'} onClick={() => setTab('appearance')}>Display & link card</Button></div>
          <div className="editor-content">
            {tab === 'details' ? <><div className="section-heading"><span className="section-number">01</span><h2>Sender & recipient</h2></div><div className="field-grid">{field('sender', 'Sender name')}{field('reference', 'Transaction reference')}{field('recipient', 'Recipient name', true)}</div><div className="section-heading"><span className="section-number">02</span><h2>Transaction details</h2><span className="currency-label">KES</span></div><div className="field-grid">{field('amount', 'Amount sent', false, true)}{field('balance', 'New balance', false, true)}{field('cost', 'Transaction cost', false, true)}{field('limit', 'Daily transaction limit', false, true)}{field('date', 'Transaction date')}{field('time', 'Transaction time')}</div><div className="section-heading"><span className="section-number">03</span><h2>Message link</h2></div><div className="field-grid">{field('link', 'Link URL', true)}</div></> : <><div className="section-heading"><span className="section-number">01</span><h2>Conversation display</h2></div><div className="field-grid">{field('timestamp', 'Message timestamp')}{field('statusTime', 'Status-bar time')}<label className="editor-field field-full"><span>Android status icons</span><Select value={draft.statusStyle} onValueChange={v => { const statusStyle = v as StatusStyle; setDraft(prev => ({ ...prev, statusStyle, statusFont: DEVICE_STYLES[statusStyle].font })); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(DEVICE_STYLES).map(([k, d]) => <SelectItem key={k} value={k}>{d.label}</SelectItem>)}</SelectContent></Select></label><label className="editor-field field-full"><span>Status-bar font</span><Select value={draft.statusFont} onValueChange={v => setDraft(prev => ({ ...prev, statusFont: v as StatusFont }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(STATUS_FONTS).map(([k, f]) => <SelectItem key={k} value={k} style={{ fontFamily: f.family }}>{f.label}</SelectItem>)}</SelectContent></Select></label><label className="editor-field field-full"><span>Demo marker</span><Select value={draft.showDemoMarker ? 'on' : 'off'} onValueChange={v => setDraft(prev => ({ ...prev, showDemoMarker: v === 'on' }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="on">Show DEMO watermark</SelectItem><SelectItem value="off">Hidden — production ready</SelectItem></SelectContent></Select></label>{field('footer', 'Footer text', true)}</div><div className="section-heading"><span className="section-number">02</span><h2>Link card</h2><Switch aria-label="Show link card" checked={draft.showCard} onCheckedChange={showCard => setDraft(prev => ({ ...prev, showCard }))} className="ml-auto" /></div><div className="field-grid">{field('cardTitle', 'Card title')}{field('cardDomain', 'Display domain')}</div></>}
          </div>
          <div className="editor-bottom"><span><CircleCheck size={15} />{dirty ? 'Preview updated' : 'Ready to edit'}</span><Button variant="ghost" size="sm" onClick={copyMessage}>{copied ? <Check /> : <Code2 />}{copied ? 'Copied' : 'Copy message'}</Button></div>
        </section>
        <section className="preview-pane" aria-label="Preview"><div className="preview-heading"><span><Smartphone size={17} /> Live preview</span><span className="live-badge"><span /> Live</span></div><div className="preview-stage"><MessagePreview ref={previewRef} draft={activeDraft} /></div><div className="preview-caption"><span className="demo-pill">{activeDraft.showDemoMarker ? 'DEMO' : 'PRODUCTION'}</span><span>M-PESA · Message preview</span></div></section>
      </div>
      <MessageBatch draft={activeDraft} onPreview={message => { setDraft(message); setBatchPreview(true); setLastExport(null); setUploadedPreview(null); setReview({ state: 'idle', text: '' }); setNotice('Demo batch message selected'); }} />
      <section className="review-pane" aria-label="AI visual check">
        <div className="pane-heading"><span><Sparkles size={18} /> AI visual check</span><span className="draft-badge">{lastExport ? 'Exported image ready' : 'No exported image yet'}</span></div>
        <div className="review-body">
          <p>Compares the live preview with your exported image and suggests layout fixes for any differences. Download an image first, or upload one.</p>
          <div className="review-actions">
            <Button variant="outline" asChild><label><Upload /> Upload preview screenshot<input aria-label="Upload preview screenshot" type="file" accept="image/png,image/jpeg" hidden onChange={e => uploadExport(e.target.files?.[0], true)} /></label></Button>
            <Button variant="outline" asChild><label><Upload /> Upload exported image<input type="file" accept="image/png,image/jpeg" hidden onChange={e => uploadExport(e.target.files?.[0])} /></label></Button>
            <Button onClick={runReview} disabled={!lastExport || review.state === 'loading'}><Sparkles />{review.state === 'loading' ? 'Checking…' : 'Check for mismatches'}</Button>
          </div>
          {uploadedPreview && <div className="review-actions"><span>Preview screenshot ready</span><Button variant="ghost" size="sm" onClick={() => setUploadedPreview(null)}>Use current preview</Button></div>}
          {lastExport && <img className="review-thumb" src={lastExport} alt="Exported image being checked" />}
          {review.state !== 'idle' && review.state !== 'loading' && <div className={`review-result ${review.state === 'error' ? 'is-error' : ''}`}>{review.text}</div>}
        </div>
      </section>
      <footer className="workspace-footer"><span>Message Studio <span className="footer-dot">·</span> Development workspace</span><span role="status">{notice || 'No real messages or transactions'}</span></footer>
    </main>
  </div>;
}
