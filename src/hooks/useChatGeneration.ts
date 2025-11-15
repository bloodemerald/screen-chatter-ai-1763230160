import { useState, useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase";
import type { ChatMessage, PersonalityWeight } from "@/lib/types";

interface UseChatGenerationProps {
  screenshot: string | null;
  frequency: number;
  personalities: PersonalityWeight[];
  onMessageGenerated: (message: ChatMessage) => void;
}

export function useChatGeneration({
  screenshot,
  frequency,
  personalities,
  onMessageGenerated,
}: UseChatGenerationProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const generateMessage = useCallback(async () => {
    if (!screenshot) return;

    try {
      const { data, error } = await supabase.functions.invoke("generate-chat", {
        body: {
          screenshot,
          personalities: personalities.filter((p) => p.weight > 0),
        },
      });

      if (error) throw error;

      if (data?.message) {
        const newMessage: ChatMessage = {
          id: crypto.randomUUID(),
          username: data.username || "ChatUser",
          message: data.message,
          timestamp: Date.now(),
          personality: data.personality || "helpful",
        };
        onMessageGenerated(newMessage);
      }
    } catch (error) {
      console.error("Error generating message:", error);
    }
  }, [screenshot, personalities, onMessageGenerated]);

  const startGeneration = useCallback(() => {
    if (!screenshot) return;

    setIsGenerating(true);
    generateMessage(); // Generate first message immediately

    intervalRef.current = window.setInterval(() => {
      generateMessage();
    }, frequency * 1000);
  }, [screenshot, frequency, generateMessage]);

  const stopGeneration = useCallback(() => {
    setIsGenerating(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return { isGenerating, startGeneration, stopGeneration };
}
