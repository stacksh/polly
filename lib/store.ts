// lib/store.ts
export type Poll = {
  id: string;
  question: string;
  options: string[];
  votes: number[];
  createdAt: number;
};

// In-memory storage (dev only)
const polls = new Map<string, Poll>();

// Simple pub/sub per poll for SSE
type Listener = (poll: Poll) => void;
const listeners = new Map<string, Set<Listener>>();

function notify(id: string) {
  const poll = polls.get(id);
  if (!poll) return;
  const subs = listeners.get(id);
  if (!subs) return;
  for (const cb of subs) cb(poll);
}

export function subscribe(id: string, cb: Listener) {
  if (!listeners.has(id)) listeners.set(id, new Set());
  listeners.get(id)!.add(cb);
  return () => listeners.get(id)!.delete(cb);
}

export function createPoll(question: string, options: string[]): Poll {
  const id = crypto.randomUUID();
  const cleaned = options.map((o) => o.trim()).filter(Boolean);
  if (cleaned.length < 2 || cleaned.length > 4) {
    throw new Error("Poll must have 2 to 4 options.");
  }
  const poll: Poll = {
    id,
    question: question.trim(),
    options: cleaned,
    votes: Array(cleaned.length).fill(0),
    createdAt: Date.now(),
  };
  polls.set(id, poll);
  return poll;
}

export function getPoll(id: string) {
  return polls.get(id) || null;
}

export function vote(id: string, index: number) {
  const poll = polls.get(id);
  if (!poll) throw new Error("Poll not found.");
  if (index < 0 || index >= poll.options.length) {
    throw new Error("Invalid option index.");
  }
  poll.votes[index] += 1;
  notify(id);
  return poll;
}
