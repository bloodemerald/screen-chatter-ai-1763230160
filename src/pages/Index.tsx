import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "@/components/ChatMessage";
import { SettingsDialog } from "@/components/SettingsDialog";
import { useScreenCapture } from "@/hooks/useScreenCapture";
import { useChatGeneration } from "@/hooks/useChatGeneration";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { CHAT_PERSONALITIES, DEFAULT_FREQUENCY } from "@/lib/constants";
import { exportChatHistory } from "@/lib/utils";
import type { ChatMessage as ChatMessageType, PersonalityWeight } from "@/lib/types";
import {
  Monitor,
  Play,
  Pause,
  Settings,
  Download,
  Trash2,
  ExternalLink,
} from "lucide-react";

export default function Index() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [moderatorInput, setModeratorInput] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [frequency, setFrequency] = useState(DEFAULT_FREQUENCY);
  const [personalities, setPersonalities] = useState<PersonalityWeight[]>(
    CHAT_PERSONALITIES.map((p) => ({ id: p.id, weight: 50 }))
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const { screenshot, isCapturing, captureScreen } = useScreenCapture();
  const { isGenerating, startGeneration, stopGeneration } = useChatGeneration({
    screenshot,
    frequency,
    personalities,
    onMessageGenerated: (message) => {
      setMessages((prev) => [...prev, message]);
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleModeratorMessage = () => {
    if (!moderatorInput.trim()) return;

    const newMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      username: "Moderator",
      message: moderatorInput,
      timestamp: Date.now(),
      personality: "helpful",
      isModerator: true,
    };

    setMessages((prev) => [...prev, newMessage]);
    setModeratorInput("");
  };

  const handleClearChat = () => {
    if (confirm("Clear all chat messages?")) {
      setMessages([]);
    }
  };

  const handleExport = (format: "txt" | "json") => {
    exportChatHistory(messages, format);
  };

  const handlePopout = () => {
    const url = window.location.href + "?popout=true";
    window.open(
      url,
      "ChatPopout",
      "width=400,height=600,menubar=no,toolbar=no,location=no,status=no"
    );
  };

  const toggleGeneration = () => {
    if (isGenerating) {
      stopGeneration();
    } else {
      startGeneration();
    }
  };

  useKeyboardShortcuts({
    onCaptureScreen: captureScreen,
    onToggleGeneration: toggleGeneration,
    onToggleSettings: () => setSettingsOpen(true),
    onClearChat: handleClearChat,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">Screen Chatter AI</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePopout}
              title="Open in popout window"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSettingsOpen(true)}
              title="Settings (Ctrl+/)"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Card className="p-4 bg-black/40 backdrop-blur border-white/10">
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              onClick={captureScreen}
              disabled={isCapturing}
              variant="secondary"
            >
              <Monitor className="mr-2 h-4 w-4" />
              {isCapturing ? "Capturing..." : "Capture Screen (Ctrl+K)"}
            </Button>

            <Button
              onClick={toggleGeneration}
              disabled={!screenshot}
              variant={isGenerating ? "destructive" : "default"}
            >
              {isGenerating ? (
                <>
                  <Pause className="mr-2 h-4 w-4" />
                  Stop (Space)
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Start (Space)
                </>
              )}
            </Button>

            <Button variant="outline" onClick={handleClearChat}>
              <Trash2 className="mr-2 h-4 w-4" />
              Clear (Ctrl+Shift+L)
            </Button>

            <Button
              variant="outline"
              onClick={() => handleExport("txt")}
              disabled={messages.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export TXT
            </Button>

            <Button
              variant="outline"
              onClick={() => handleExport("json")}
              disabled={messages.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export JSON
            </Button>
          </div>

          {screenshot && (
            <div className="mb-4">
              <p className="text-xs text-green-400 mb-2">
                ✓ Screen captured - AI can see your screen
              </p>
            </div>
          )}

          <ScrollArea className="h-[400px] rounded border border-white/10 bg-black/60">
            <div ref={scrollRef} className="p-2">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <p>No messages yet</p>
                  <p className="text-sm mt-2">
                    Capture your screen and start generation
                  </p>
                </div>
              ) : (
                messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
              )}
            </div>
          </ScrollArea>

          <div className="mt-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleModeratorMessage();
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Type as moderator..."
                value={moderatorInput}
                onChange={(e) => setModeratorInput(e.target.value)}
                className="bg-black/40 border-white/10"
              />
              <Button type="submit" disabled={!moderatorInput.trim()}>
                Send
              </Button>
            </form>
          </div>
        </Card>

        <div className="text-xs text-white/60 text-center">
          <p>
            Shortcuts: Ctrl+K (Capture) | Space (Start/Stop) | Ctrl+/ (Settings)
            | Ctrl+Shift+L (Clear)
          </p>
        </div>
      </div>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        frequency={frequency}
        onFrequencyChange={setFrequency}
        personalities={personalities}
        onPersonalitiesChange={setPersonalities}
      />
    </div>
  );
}
