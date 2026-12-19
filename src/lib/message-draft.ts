import type { StatusFont, StatusStyle } from '@/lib/phone-fonts';
export type { StatusFont, StatusStyle } from '@/lib/phone-fonts';

export const initialDraft = {
  sender: 'MPESA',
  reference: 'UJ5KP9AI1B',
  recipient: 'MOZART ONGEGU',
  amount: '70.00',
  balance: '15.80',
  cost: '0.00',
  limit: '499,800.00',
  date: '5/10/26',
  time: '11:22 PM',
  timestamp: 'Yesterday · 23:22',
  statusTime: '10:06',
  cardTitle: 'Fintech App',
  cardDomain: 'saf.cx',
  link: 'https://saf.cx/kWQpy',
  footer: "Sender can't accept replies. Contact them directly.",
  showCard: true,
  showDemoMarker: true,
  statusStyle: 'pixel' as StatusStyle,
  statusFont: 'roboto' as StatusFont,
};

export type MessageDraft = typeof initialDraft;

export function messageText(draft: MessageDraft) {
  return `${draft.reference} Confirmed. Ksh${draft.amount} sent to ${draft.recipient} on ${draft.date} at ${draft.time}. New M-PESA balance is Ksh${draft.balance}. Transaction cost, Ksh${draft.cost}. Amount you can transact within the day is ${draft.limit}. See all your balances now ${draft.link}`;
}
