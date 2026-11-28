import * as React from 'react';

export function PresentationControl(props: (React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) |
  (React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })): React.ReactElement;
export function MilestoneTimeline(props: {
  items: { id: string; label: React.ReactNode; current?: boolean }[];
  value: string; onChange: (id: string) => void; label: string;
}): React.ReactElement;
export function FlowConnector(props: { fork?: boolean }): React.ReactElement;
export function StageFlow(props: {
  stages: { id: string; content: React.ReactNode; fork?: boolean }[]; label: string;
}): React.ReactElement;
export function EvidenceCollector(props: {
  items: { id: string; label: React.ReactNode; current?: boolean; content: React.ReactNode }[];
  label: string; target: React.ReactNode; active?: boolean; autoAdvance?: boolean;
}): React.ReactElement;
export function PresenterNotes(props: {
  id?: string; open: boolean; title: string; children: React.ReactNode; controls?: React.ReactNode;
  clocks?: { id: string; label: string; elapsed: number; limit?: number }[];
}): React.ReactElement;
export function OverlaySequence(props: {
  frames: { id: string; label: React.ReactNode; content: React.ReactNode }[];
  label: string; intervalMs?: number; active?: boolean;
}): React.ReactElement;
