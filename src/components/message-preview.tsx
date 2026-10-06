import { forwardRef } from 'react';
import { ArrowLeft, MoreVertical, Wifi, BatteryFull, BatteryMedium, Signal, CornerUpRight, MessageSquare, Bell, Bluetooth, AlarmClock } from 'lucide-react';
import cardAsset from '@/assets/safaricom-card.asset.json';
import { type MessageDraft } from '@/lib/message-draft';

function StatusIcons({ draft }: { draft: MessageDraft }) {
  if (draft.statusStyle === 'samsung') return <><Bell size={11} /><Bluetooth size={11} /><span className="status-network">4G</span><Signal size={14} /><Wifi size={15} /><BatteryMedium size={20} /></>;
  if (draft.statusStyle === 'xiaomi') return <><span className="status-speed">0.1 KB/s</span><AlarmClock size={11} /><span className="status-network">4G+</span><Signal size={14} /><Wifi size={15} /><span className="battery-percent">87</span><BatteryFull size={20} /></>;
  if (draft.statusStyle === 'oneplus') return <><Bluetooth size={11} /><span className="status-network">VoLTE</span><Wifi size={15} /><Signal size={14} /><BatteryMedium size={20} /><span className="battery-percent">87%</span></>;
  return <><MessageSquare size={12} /><Wifi size={15} /><Signal size={14} /><BatteryFull size={20} /></>;
}

export const MessagePreview = forwardRef<HTMLDivElement, { draft: MessageDraft }>(({ draft }, ref) => {
  return (
    <div ref={ref} className={`phone-preview phone-${draft.statusStyle}`} aria-label="Live message preview">
      <div className="phone-status"><span>{draft.statusTime}</span><span><StatusIcons draft={draft} /></span></div>
      <div className="phone-header"><ArrowLeft size={23} /><div className="sender-avatar">{draft.sender.slice(0, 1) || 'M'}</div><span>{draft.sender}</span><MoreVertical className="ml-auto" size={22} /></div>
      {draft.showDemoMarker && <div className="demo-watermark">DEMO</div>}
      <div className="conversation">
        <div className="message-timestamp">{draft.timestamp}</div>
        <div className="message-row">
          <div className="message-bubble">
            <p>{draft.reference} Confirmed. Ksh{draft.amount} sent to {draft.recipient} on <u>{draft.date} at {draft.time}</u>. New M-PESA balance is Ksh{draft.balance}. Transaction cost, Ksh{draft.cost}. Amount you can transact within the day is {draft.limit}. See all your balances now <span className="message-link">{draft.link}</span></p>
            {draft.showCard && <div className="link-card"><img src={cardAsset.url} alt="Safaricom M-PESA link artwork" /><div className="link-card-copy"><strong>{draft.cardTitle}</strong><span>{draft.cardDomain}</span></div></div>}
          </div>
          <CornerUpRight className="forward-icon" size={28} />
        </div>
      </div>
      <div className="phone-footer">{draft.footer} <span>Learn more</span></div>
    </div>
  );
});
MessagePreview.displayName = 'MessagePreview';