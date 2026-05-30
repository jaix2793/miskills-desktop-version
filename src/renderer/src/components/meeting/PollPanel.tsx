"use client";

import React from "react";
import { useRoomStore } from "@/store/useRoomStore";
import { useSocketStore } from "@/store/useSocketStore";

interface PollPanelProps {
  scheduleId: string;
  occurrenceId: string;
}

const PollPanel: React.FC<PollPanelProps> = ({
  scheduleId,
  occurrenceId,
}) => {
  const polls = Object.values(useRoomStore((s) => s.polls));
  const role = useRoomStore((s) => s.role);
  const { socket } = useSocketStore();

  const canManagePolls = role === "host"

  /* ---------------- ACTIONS ---------------- */

  const vote = (pollId: string, optionIndex: number) => {
    if (!socket) return;
    socket.emit("votePoll", { pollId, optionIndex });
  };

  const togglePollStatus = (pollId: string, isActive: boolean) => {
    if (!socket) return;

    socket.emit("changePollStatus", {
      scheduleId,
      occurrenceId,
      pollId,
      isActive: !isActive,
    });
  };

  /* ---------------- RENDER ---------------- */

  return (
    <div className="bg-zinc-800 rounded p-2! space-y-2! h-full!">
      <h3 className="text-white font-semibold mb-2">Polls</h3>

      {polls.length === 0 && (
        <p className="text-gray-300">No polls yet</p>
      )}

      {polls.map((poll) => {
        const totalVotes = poll.options.reduce(
          (sum, o) => sum + o.votes,
          0
        );

        return (
          <div
            key={poll.id}
            className={`p-2 rounded ${
              poll.isActive
                ? "bg-green-600/20"
                : "bg-gray-600/20"
            }`}
          >
            {/* QUESTION */}
            <div className="flex items-start justify-between">
              <p className="font-semibold text-white">
                {poll.question}
              </p>

              {/* HOST CONTROLS */}
              {canManagePolls && (
                <button
                  onClick={() =>
                    togglePollStatus(poll.id, poll.isActive)
                  }
                  className="text-xs text-yellow-300 hover:underline"
                >
                  {poll.isActive ? "Close" : "Reopen"}
                </button>
              )}
            </div>

            {/* OPTIONS */}
            <div className="mt-2 space-y-1">
              {poll.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => vote(poll.id, idx)}
                  disabled={!poll.isActive}
                  className={`w-full text-left p-1 rounded text-white transition
                    ${
                      poll.isActive
                        ? "hover:bg-green-700/50"
                        : "opacity-60 cursor-not-allowed"
                    }`}
                >
                  {opt.text} ({opt.votes})
                </button>
              ))}
            </div>

            {/* HOST STATS */}
            {canManagePolls && (
              <p className="mt-1 text-xs text-gray-400">
                Total votes: {totalVotes}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default PollPanel;
