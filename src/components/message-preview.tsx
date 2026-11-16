import { forwardRef } from 'react';
import { ArrowLeft, MoreVertical, Wifi, BatteryFull, BatteryMedium, Signal, CornerUpRight, MessageSquare, Bell, Bluetooth, AlarmClock, Volume2, Vibrate, Nfc, MapPin } from 'lucide-react';
import cardAsset from '@/assets/safaricom-card.asset.json';
import { type MessageDraft } from '@/lib/message-draft';
import { STATUS_FONTS } from '@/lib/phone-fonts';

function StatusIcons({ draft }: { draft: MessageDraft }) {
  switch (draft.statusStyle) {
    case 'samsung': return <><Bell size={11} /><Bluetooth size={11} /><AlarmClock size={11} /><span className="status-network">5G</span><Signal size={14} /><Wifi size={15} /><span className="battery-percent">87%</span><BatteryMedium size={20} /></>;
    case 'xiaomi': return <><span className="status-speed">0.1 KB/s</span><AlarmClock size={11} /><Nfc size={11} /><span className="status-network">5G+</span><Signal size={14} /><Wifi size={15} /><span className="battery-percent">87</span><BatteryFull size={20} /></>;
    case 'oneplus': return <><Bluetooth size={11} /><Nfc size={11} /><span className="status-network">VoLTE</span><Signal size={14} /><Wifi size={15} /><BatteryMedium size={20} /><span className="battery-percent">87%</span></>;
    case 'tecno': return <><Vibrate size={11} /><MapPin size={11} /><span className="status-network">HD</span><Signal size={14} /><Signal size={14} /><Wifi size={15} /><span className="battery-percent">87%</span><BatteryFull size={20} /></>;
    case 'infinix': return <><Volume2 size={11} /><Bell size={11} /><span className="status-network">4G</span><Signal size={14} /><Signal size={14} /><Wifi size={15} /><BatteryMedium size={20} /><span className="battery-percent">87</span></>;
    case 'oppo': return <><Nfc size={11} /><AlarmClock size={11} /><MapPin size={11} /><span className="status-network">5G</span><Signal size={14} /><Wifi size={15} /><span className="battery-percent">87</span><BatteryFull size={20} /></>;
    case 'vivo': return <><Bluetooth size={11} /><Vibrate size={11} /><span className="status-network">4G+</span><Signal size={14} /><Wifi size={15} /><BatteryFull size={20} /><span className="battery-percent">87%</span></>;
    case 'motorola': return <><MapPin size={11} /><Vibrate size={11} /><span className="status-network">LTE</span><Wifi size={15} /><Signal size={14} /><BatteryFull size={20} /></>;
    default: return <><MessageSquare size={12} /><Wifi size={15} /><Signal size={14} /><BatteryFull size={20} /></>;
  }
}

export const MessagePreview = forwardRef<HTMLDivElement, { draft: MessageDraft }>(({ draft }, ref) => {
  return (
    <div ref={ref} className={`phone-preview phone-${draft.statusStyle}`} aria-label="Live message preview">
      <div className="phone-status" style={{ fontFamily: `"${STATUS_FONTS[draft.statusFont].family}", Roboto, sans-serif` }}><span>{draft.statusTime}</span><span><StatusIcons draft={draft} /></span></div>
      <div className="phone-header"><ArrowLeft size={23} /><div className="sender-avatar">{draft.sender.slice(0, 1) || 'M'}</div><span>{draft.sender}</span><MoreVertical className="ml-auto" size={22} /></div>
      {draft.showDemoMarker && <div className="demo-watermark">DEMO</div>}
      <div className="conversation">
        <div className="message-timestamp">{draft.timestamp}</div>
        <div className="message-row">
          <div className="message-bubble">
            <p>{draft.reference} Confirmed. Ksh{draft.amount} sent to {draft.recipient} on <span className="transaction-date">{draft.date} at {draft.time}</span>. New M-PESA balance is Ksh{draft.balance}. Transaction cost, Ksh{draft.cost}. Amount you can transact within the day is {draft.limit}. See all your balances now <span className="message-link">{draft.link}</span></p>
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