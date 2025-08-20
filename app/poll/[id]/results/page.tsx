"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import ProgressBar from "@/components/Progressbar";

type Poll = {
  id: string;
  question: string;
  options: string[];
  votes: number[];
  createdAt: number;
};

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const evtRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!id) return;

    // Start SSE stream
    const es = new EventSource(`/api/polls/${id}/stream`);
    evtRef.current = es;
    es.onmessage = (ev) => {
      const data: Poll = JSON.parse(ev.data);
      setPoll(data);
    };
    es.onerror = () => {
      es.close();
    };

    return () => {
      es.close();
    };
  }, [id]);

  if (!poll) return <div className="p-6">Loading...</div>;

  const total = poll.votes.reduce((a, b) => a + b, 0);
  const shareUrl =
    typeof window !== "undefined" ? window.location.href.replace(/\/results$/, "") : "";

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 p-6 rounded-2xl shadow">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold mb-4">{poll.question}</h1>
          <button
            className="ml-4 px-3 py-2 border rounded text-sm"
            onClick={async () => {
              await navigator.clipboard.writeText(shareUrl);
              alert("Link copied!");
            }}
          >
            Copy Link
          </button>
        </div>

        <div className="space-y-4">
          {poll.options.map((opt, i) => {
            const pct = total ? (poll.votes[i] / total) * 100 : 0;
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span>{opt}</span>
                  <span className="text-sm text-gray-500">
                    {poll.votes[i]} {poll.votes[i] === 1 ? "vote" : "votes"} ({pct.toFixed(1)}%)
                  </span>
                </div>
                <ProgressBar value={pct} />
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-gray-500">Total votes: {total}</p>
      </div>
    </div>
  );
}
