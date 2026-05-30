"use client";

import React from "react";
import { useParticipants } from "@livekit/components-react";
import { Hand, Mic, MicOff } from "lucide-react";
import { getRole } from "@/utils/videoCallingRoles";
import { useSocketStore } from "@/store/useSocketStore";
import { useRoomStore } from "@/store/useRoomStore";

const ParticipantsPanel: React.FC = () => {
  const participants = useParticipants();
  const { socket } = useSocketStore();
  const handsRaised = useRoomStore((s) => s.handsRaised);

  // TODO: replace with real current user role from auth/context
  const currentUserRole = "host";
  const canControlAudio = ["host", "coHost", "admin"].includes(currentUserRole);

  const handleMute = (targetUserId: string) => {
    socket?.emit("muteUser", { targetUserId });
  };

  const handleUnMute = (targetUserId: string) => {
    socket?.emit("unmuteUser", { targetUserId });
  };

  console.log('participants', participants)


  return (
    <div className="h-full overflow-auto rounded bg-zinc-800 p-3 space-y-2!">
      <h3 className="text-sm font-semibold text-white">
        Participants ({participants.length})
      </h3>

      {participants.map((p) => {
        const isSpeaking = p.isSpeaking;
        const role = getRole(p.metadata);
        const isHost = role === "host";

        const showMuteButton = canControlAudio && isHost;

        return (
          <div
            key={p.sid}
            className={`flex items-center justify-between rounded px-2 py-1 text-sm text-white ${isSpeaking ? "ring-2 ring-green-500" : "bg-zinc-700"
              }`}
          >
            <span className="truncate">
              {p.name}
              {isHost && (
                <span className="ml-1 text-xs text-green-400">(Host)</span>
              )}
            </span>

            <div className="flex items-center gap-2">
              {isSpeaking && <span>🎤</span>}

              {handsRaised[p.identity] && (
                <Hand className="text-yellow-400 animate-pulse" size={16} />
              )}

              {
                canControlAudio && p?.isMicrophoneEnabled &&
                (
                  <button
                    onClick={() => handleMute(p.identity)}
                    className="text-red-400 hover:text-red-300"
                    title="Mute participant"
                  >
                    <MicOff size={16} />
                  </button>
                )
              }

              {/* {showMuteButton ? (
                <button
                  onClick={() => handleMute(p.identity)}
                  className="text-red-400 hover:text-red-300"
                  title="Mute participant"
                >
                  <MicOff size={16} />
                </button>
              ) : (
                <button
                  onClick={() => handleMute(p.identity)}
                  className="text-red-400 hover:text-red-300"
                  title="Mute participant"
                >
                  <Mic size={16} />
                </button>
              )} */}
            </div>
          </div>
        );
      })}
    </div >
  );
};

export default ParticipantsPanel;
