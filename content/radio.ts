// The team radio feed on the pit wall. Messages roll in one at a time, newest on top.
// from:  'PIT' = the pit wall talking to me, 'NAMISH' = me answering.
// to:    the panel that opens when someone clicks the message.
// Keep each one short, like real radio. The Now items are added to the end automatically.

import type { PanelId } from '@/lib/nav';
import { now } from './now';

export interface RadioMessage {
  from: 'PIT' | 'NAMISH';
  text: string;
  to: PanelId;
}

const written: RadioMessage[] = [
  { from: 'PIT', text: 'Namish, box box. AI capex paper is about halfway there.', to: 'projects' },
  { from: 'NAMISH', text: 'Copy that. Settling into Nagoya.', to: 'now' },
  { from: 'PIT', text: 'Biggest lap so far: India to Japan. Check the replay.', to: 'career' },
  { from: 'PIT', text: 'Conflicts paper is out on track. McKinsey case first.', to: 'projects' },
  { from: 'NAMISH', text: 'Pitching a case sim weekend for spring 2027.', to: 'projects' },
  { from: 'PIT', text: 'NPSC STEAM paper is in. Waiting on review.', to: 'career' },
  { from: 'NAMISH', text: 'Case discussion next. Ready to defend the call.', to: 'about' },
  { from: 'PIT', text: 'Analytics build is in the garage. Keep pushing.', to: 'projects' },
  { from: 'PIT', text: 'Radio is open. Anyone can call in.', to: 'contact' },
];

export const radio: RadioMessage[] = [
  ...written,
  ...now.items.map((it) => ({ from: 'NAMISH' as const, text: `${it.label}: ${it.text}`, to: 'now' as const })),
];
