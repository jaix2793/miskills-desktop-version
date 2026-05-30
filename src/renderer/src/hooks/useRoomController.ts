"use client";

import { useEffect, useRef } from "react";
import { useSocketStore } from "@/store/useSocketStore";
import { useRoomStore } from "@/store/useRoomStore";
import { useAuth } from "@/store/auth/useAuthStore";
import { toast } from "sonner";
import { useUnmuteStore } from "@/store/useUnmuteStore";
// import { usePromptStore } from "@/store/usePromptStore";
import { truncate } from "@/utils/truncate";

interface JoinRoomPayload {
  scheduleId: string;
  occurrenceId: string;
}


export function useRoomController({
  scheduleId,
  occurrenceId,
}: JoinRoomPayload) {
  const { user } = useAuth();
  const { socket, status, connectSocket } = useSocketStore();
  const {
    setRole,
    setLivekitAuth,
    resetRoom,
  } = useRoomStore();

  const { setApproved, setRequested } = useUnmuteStore();
  const { clearMessages, addMessage } = useRoomStore()

  const joinedRef = useRef(false);

  /* ---------------- ENSURE SOCKET ---------------- */
  useEffect(() => {
    if (status === "idle" || status === "disconnected") {
      connectSocket(false);
    }
  }, [status, connectSocket]);

  /* ---------------- SOCKET EVENTS ---------------- */
  useEffect(() => {
    if (!socket) return;

    const onLivekitAuth = ({ token, url }: any) => {
      setLivekitAuth(token, url);
    };


    const onJoinDenied = (payload: any) => {
      toast.error(`${payload?.reason} 321` || "Unable to join meeting");
    };

    const onError = (err: any) => {
      toast.error(`${err?.message} 123` || "Socket error");
    };


    const onUnmuteGranted = () => {
      setApproved(true);
      setRequested(false);
      toast.success("You are allowed to unmute 🎤");
    };

    const onUnmuteRejected = () => {
      setRequested(false);
      toast.error("Unmute request rejected");
    };


    const onChatHistory = (payload: {
      messages: any[];
      hasMore: boolean;
      oldestTimestamp: number | null;
    }) => {

      console.log('chat history received')
      // 🔥 REPLACE chat completely
      clearMessages();

      payload.messages.forEach((msg) => {
        addMessage(msg);
      });
    };

    const onNewChat = (msg: any) => {
      if (user?._id && msg.senderId !== user._id) {
        toast.info(
          `${msg.senderName}: ${truncate(msg.text, 20)}`
        );
      }
      addMessage(msg);
    };

    const onHandEvent = (payload: {
      type: "handRaised" | "handLowered";
      userId: string;
      username: string;
    }) => {
      if (payload.type === "handRaised") {
        if (user?._id && payload.userId !== user._id) {
          toast.info("Hand Raised ✋", {
            description: `${payload.username} raised their hand`,
            duration: 3000,
          });
        }

        useRoomStore
          .getState()
          .setHandRaised(payload.userId, payload.username);
      }

      if (payload.type === "handLowered") {
        useRoomStore
          .getState()
          .removeHandRaised(payload.userId);
      }
    };

    socket.on("handEvent", onHandEvent);



    socket.on("chatHistory", onChatHistory);
    socket.on("newChat", onNewChat);

    socket.on("unmuteGranted", onUnmuteGranted);
    socket.on("unmuteRejected", onUnmuteRejected);

    socket.on("livekit-auth", onLivekitAuth);
    socket.on("joinDenied", onJoinDenied);
    socket.on("error", onError);





    /* ---------------- POLL EVENTS ---------------- */

    const onPollHistory = (polls: any[]) => {
      const { clearPolls, addPoll } = useRoomStore.getState();
      clearPolls();
      polls.forEach(addPoll);
    };

    const onPollCreated = (poll: any) => {
      useRoomStore.getState().addPoll(poll);
    };

    const onVoteEvent = (poll: any) => {
      useRoomStore.getState().updatePoll({
        id: poll.id,
        options: poll.options,
      });
    };

    const onPollStatusUpdate = ({
      pollId,
      isActive,
    }: {
      pollId: string;
      isActive: boolean;
    }) => {
      useRoomStore.getState().updatePoll({
        id: pollId,
        isActive,
      });
    };

    socket.on("pollHistory", onPollHistory);
    socket.on("pollEvent", onPollCreated);
    socket.on("voteEvent", onVoteEvent);
    socket.on("pollStatusUpdate", onPollStatusUpdate);









    return () => {
      socket.off("livekit-auth", onLivekitAuth);
      socket.off("joinDenied", onJoinDenied);
      socket.off("error", onError);
      socket.off("chatHistory", onChatHistory);
      socket.off("newChat", onNewChat);
      socket.off("unmuteGranted", onUnmuteGranted);
      socket.off("unmuteRejected", onUnmuteRejected);
      socket.off("handEvent", onHandEvent);

      socket.off("pollHistory", onPollHistory);
      socket.off("pollEvent", onPollCreated);
      socket.off("voteEvent", onVoteEvent);
      socket.off("pollStatusUpdate", onPollStatusUpdate);


    };
  }, [socket, setLivekitAuth, setRole]);

  /* ---------------- JOIN ROOM ---------------- */
  useEffect(() => {
    if (!socket || status !== "connected") return;
    if (!user || joinedRef.current) return;

    joinedRef.current = true;

    socket.emit("joinRoom", {
      scheduleId,
      occurrenceId,
      platformId: "miskills",
      userId: user._id,
      username: user.name,
    });
  }, [socket, status, user, scheduleId, occurrenceId]);

  /* ---------------- CLEANUP ---------------- */
  useEffect(() => {
    return () => {
      resetRoom();
      joinedRef.current = false;
    };
  }, [resetRoom]);
}
