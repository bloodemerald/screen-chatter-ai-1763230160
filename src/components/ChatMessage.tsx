import type { ChatMessage as ChatMessageType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CHAT_PERSONALITIES } from "@/lib/constants";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const personality = CHAT_PERSONALITIES.find((p) => p.id === message.personality);
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex items-start gap-2 px-3 py-2 hover:bg-accent/50 transition-colors",
        message.isModerator && "bg-blue-500/10"
      )}
    >
      <span className="text-xs text-muted-foreground mt-1 min-w-[45px]">
        {time}
      </span>
      <div className="flex-1 min-w-0">
        <span
          className={cn(
            "font-semibold mr-2",
            message.isModerator ? "text-blue-400" : "text-purple-400"
          )}
        >
          {personality?.emoji} {message.username}
        </span>
        <span className="text-sm break-words">{message.message}</span>
      </div>
    </div>
  );
}
