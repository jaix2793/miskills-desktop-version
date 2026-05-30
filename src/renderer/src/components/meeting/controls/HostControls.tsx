"use client";

import { TrackToggle, useRoomContext } from "@livekit/components-react";
import { Track, LocalVideoTrack } from "livekit-client";
import { useSocketStore } from "@/store/useSocketStore";
import { useState } from "react";
import RaiseHandButton from "./RaiseHandButton";

const HostControls = () => {
  const socket = useSocketStore((s) => s.socket);
  const room = useRoomContext();

  const [screenTrack, setScreenTrack] = useState<LocalVideoTrack | null>(null);

  const muted = !room.localParticipant?.isMicrophoneEnabled;

  const toggleScreenShare = async () => {
    // 🛑 STOP sharing
    if (screenTrack) {
      await room.localParticipant.unpublishTrack(screenTrack);
      screenTrack.stop();
      setScreenTrack(null);
      return;
    }

    // ▶️ START sharing (Electron intercepts this)
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false, // system audio only works on Windows via loopback
    });

    const track = new LocalVideoTrack(stream.getVideoTracks()[0]);

    await room.localParticipant.publishTrack(track, {
      source: Track.Source.ScreenShare,
    });

    setScreenTrack(track);
  };

  return (
    <div className="flex gap-3">
      {/* 🎤 MIC */}
      <TrackToggle
        source={Track.Source.Microphone}
        className={`rounded-[8px]! px-6! py-3! font-medium! transition ${muted
          ? "bg-amber-600! hover:bg-amber-500!"
          : "bg-emerald-600! hover:bg-emerald-500!"
          }`}
      >
        Mic
      </TrackToggle>

      {/* 🖥 SCREEN SHARE */}
      <button
        onClick={toggleScreenShare}
        className={`px-4 py-2 rounded cursor-pointer ${screenTrack
          ? "bg-green-600 hover:bg-green-700"
          : "bg-zinc-600 hover:bg-zinc-700"
          }`}
      >
        {screenTrack ? "Stop Share" : "Share Screen"}
      </button>

      <RaiseHandButton />
      {/* ⛔ END MEETING */}
      <button
        className="px-4 py-2 rounded bg-red-500 hover:bg-red-600 cursor-pointer"
        onClick={() => socket?.emit("endRoom")}
      >
        End Meeting
      </button>
    </div>
  );
};

export default HostControls;
