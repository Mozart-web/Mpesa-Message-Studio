import { ArrowLeft, MoreVertical, Wifi, BatteryFull, Signal, CornerUpRight, MessageSquare } from 'lucide-react';
import cardAsset from '@/assets/safaricom-card.asset.json';
import { type MessageDraft } from '@/lib/message-draft';

export function MessagePreview({ draft }: { draft: MessageDraft }) {
  return (
    <div className="phone-preview" aria-label="Live message preview">
      <div className="phone-status"><span>{draft.statusTime}</span><span><MessageSquare size={12} /><Wifi size={15} /><Signal size={14} /><BatteryFull size={20} /></span></div>
      <div className="phone-header"><ArrowLeft size={23} /><div className="sender-avatar">{draft.sender.slice(0, 1) || 'M'}</div><span>{draft.sender}</span><MoreVertical className="ml-auto" size={22} /></div>
      <div className="demo-watermark">DEMO · NOT A REAL TRANSACTION</div>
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
}