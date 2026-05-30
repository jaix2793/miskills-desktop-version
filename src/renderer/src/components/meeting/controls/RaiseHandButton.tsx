"use client";

import { useAuth } from "@/store/auth/useAuthStore";
import { useRoomStore } from "@/store/useRoomStore";
import { useSocketStore } from "@/store/useSocketStore";
import { Hand } from "lucide-react";

const RaiseHandButton = () => {
  const { socket } = useSocketStore();
  const scheduleId = useRoomStore((s) => s.scheduleId);
  const occurrenceId = useRoomStore((s) => s.occurrenceId);
  const handsRaised = useRoomStore((s) => s.handsRaised);

  const {user} = useAuth()
  const userId = user?._id
  const isRaised = userId && Boolean(handsRaised[userId]);

  const toggleHand = () => {
    if (!socket) return;

    socket.emit(isRaised ? "lowerHand" : "raiseHand", {
      scheduleId,
      occurrenceId,
    });
  };

  return (
    <button
      onClick={toggleHand}
      className={`flex! items-center! gap-2! rounded! px-4! py-2! text-sm! font-semibold! cursor-pointer! ${
        isRaised
          ? "bg-blue-900! text-black!"
          : "bg-blue-600! text-white!"
      }`}
    >
      <Hand size={16} />
      {isRaised ? "Lower Hand" : "Raise Hand"}
    </button>
  );
};

export default RaiseHandButton;
