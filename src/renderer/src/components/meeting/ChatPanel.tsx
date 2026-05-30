"use client";

import React, { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { useRoomStore } from "@/store/useRoomStore";
import clsx from "clsx";

interface ChatPanelProps {
  socket: Socket | null;
  scheduleId: string;
  occurrenceId: string;
}

const ChatPanel: React.FC<ChatPanelProps> = ({
  socket,
  scheduleId,
  occurrenceId,
}) => {
  const messages = useRoomStore((s) => s.messages);
  const addMessage = useRoomStore((s) => s.addMessage);
  const clearMessages = useRoomStore((s) => s.clearMessages);

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /* ---------------- AUTO SCROLL ---------------- */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  /* ---------------- SEND MESSAGE ---------------- */

  const sendMessage = () => {
    if (!input.trim() || !socket) return;

    socket.emit("chatMessage", {
      scheduleId,
      occurrenceId,
      text: input.trim(),
    });

    setInput("");
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="flex h-full flex-col rounded bg-zinc-900 p-3">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2! pr-1">
        {messages.map((msg, idx) => {
          const role = msg.meta?.userRole;

          return (
            <div
              key={idx}
              className="rounded bg-zinc-800 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-300">
                  {msg.senderName}
                </span>

                {role && (
                  <span
                    className={clsx(
                      "rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide",
                      role === "host"
                        ? "bg-green-600 text-white"
                        : "bg-zinc-700 text-zinc-300"
                    )}
                  >
                    {role}
                  </span>
                )}
              </div>

              <p className="mt-1 text-white leading-relaxed break-words break-all">
                {msg.text}
              </p>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="mt-2 flex gap-2">
        <input
          className="flex-1 rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-green-600"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          maxLength={600}
          placeholder="Type a message…"
        />

        <button
          onClick={sendMessage}
          className="rounded bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatPanel;
