// =====================================================================
// rounds.js — the 8 "Spot the Scam" messages (DATA ONLY, no logic).
//
// These are deliberately TRICKY. Each scam hides its tell in one small
// detail (a lookalike link, a "helpful" cancel button, a changed
// number, a PIN to "receive" money). Each legit one is written to look
// a little alarming, so players must read what the message actually
// ASKS them to do, not how it feels.
//
// Each round:
//   id       number 1-8
//   short    short name (used in the report chart)
//   type     how it is drawn: 'sms' | 'whatsapp' | 'email' | 'upi' | 'qr'
//   sender   who it appears to come from
//   time     time shown on the message
//   subject  (email only)
//   amount   (upi only)
//   text     the message itself (this is what the engine checks)
//   answer   'scam' or 'legit'
//   explain  one line shown after answering
//   flags    extra words to highlight (besides what the engine finds)
//
// Rule (checked on tests/engine.test.html): every scam round must be
// SUSPICIOUS or DANGEROUS in the engine, every legit round must be SAFE.
// =====================================================================

export const ROUNDS = [
  {
    id: 1,
    short: 'Fake order alert',
    type: 'sms',
    sender: 'VM-SBIALT',
    time: '2:14 pm',
    text: 'SBI: Rs.49,999 debited for your Apple iPhone 15 order. If this wasn\'t you, cancel within 30 minutes at https://sbi-secure-cancel.in/stop',
    answer: 'scam',
    explain: 'The panic is the bait and the "cancel" link is the trap. SBI\'s real site is onlinesbi.com, never sbi-secure-cancel.in.',
    flags: ['cancel within 30 minutes'],
  },
  {
    id: 2,
    short: 'Genuine debit',
    type: 'sms',
    sender: 'AD-HDFCBK',
    time: '1:05 pm',
    text: 'Rs.2,499 spent on HDFC Bank Card xx7731 at BIGBASKET on 01-Dec. Avl bal Rs.18,220. Not you? Block the card in your HDFC Bank app. -HDFC Bank',
    answer: 'legit',
    explain: 'A normal transaction alert: no link, no OTP asked, and it sends you to the app you already use. This is what real looks like.',
    flags: [],
  },
  {
    id: 3,
    short: 'New number, pay',
    type: 'whatsapp',
    sender: '+91 81XXX X9032',
    time: '7:48 pm',
    text: 'Hi beta, this is my new number, save it. I\'m stuck in a meeting, can you quickly pay the electricity bill of Rs.2,340? I\'ll return it tonight.',
    answer: 'scam',
    explain: 'The "family member on a new number in a hurry" trick. A changed number plus an urgent money ask means call the OLD number first.',
    flags: ['new number'],
  },
  {
    id: 4,
    short: 'College fee link',
    type: 'email',
    sender: 'Accounts Office <fees@srmu-studentportal.online>',
    subject: 'Semester fee payment pending',
    time: '11:02 am',
    text: 'Dear Student,\n\nYour semester fee of Rs.56,000 is still pending. To avoid a late penalty, pay before 5 PM today using the secure link below.\n\nPay now: https://srmu-studentportal.online/fees\n\nRegards,\nAccounts Office',
    answer: 'scam',
    explain: 'Colleges collect fees through the official ERP portal you log into, not a link in an email. The ".online" address is the giveaway.',
    flags: ['before 5 PM today'],
  },
  {
    id: 5,
    short: 'Login OTP',
    type: 'sms',
    sender: 'JD-ICICIB',
    time: '6:21 pm',
    text: '729104 is your OTP for login. Valid for 10 minutes. Do not share it with anyone, including bank staff. -ICICI Bank',
    answer: 'legit',
    explain: 'A real OTP you requested, warning you not to share it. Safe, as long as YOU asked for it and you never share it.',
    flags: [],
  },
  {
    id: 6,
    short: 'Refund, enter PIN',
    type: 'upi',
    sender: 'refunds.desk@okaxis',
    amount: '₹1,870',
    time: '4:30 pm',
    text: 'Your refund of ₹1,870 for the cancelled order is ready. Enter your UPI PIN to receive it in your account.',
    answer: 'scam',
    explain: 'You never enter your PIN to RECEIVE money, only to send it. A genuine refund lands on its own, no PIN needed.',
    flags: [],
  },
  {
    id: 7,
    short: 'Power cut notice',
    type: 'sms',
    sender: 'VK-UPPCL',
    time: '8:30 am',
    text: 'Scheduled power supply interruption in your area on 02-Dec from 10:00 AM to 2:00 PM for maintenance work. Inconvenience is regretted. -UPPCL',
    answer: 'legit',
    explain: 'An information notice with no link, no payment and nothing to do. Alarming-sounding is not the same as a scam, check what it ASKS.',
    flags: [],
  },
  {
    id: 8,
    short: 'Scan for refund',
    type: 'qr',
    sender: '+91 73XXX X1180',
    time: '3:20 pm',
    text: 'This is the Amazon returns desk. Your refund of ₹1,299 is approved. Scan this QR code to receive your refund instantly in your account.',
    answer: 'scam',
    explain: 'Scanning a QR code always SENDS money, never receives it. No refund ever needs you to scan anything.',
    flags: ['returns desk'],
  },
];
