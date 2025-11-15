import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent";

interface PersonalityWeight {
  id: string;
  weight: number;
}

interface RequestBody {
  screenshot: string;
  personalities: PersonalityWeight[];
}

const PERSONALITY_PROMPTS = {
  toxic: "Be sarcastic, slightly toxic, and critical. Use gaming slang and mock mistakes.",
  helpful: "Be helpful, educational, and supportive. Offer tips and explanations.",
  meme: "Use memes, emotes, and internet slang. Be funny and reference popular memes.",
  backseat: "Give unsolicited advice constantly. Tell them what they should do next.",
  hype: "Be extremely enthusiastic and supportive. Use caps and hype language.",
  lurker: "Be quiet most of the time. Rarely comment, but when you do, it's brief.",
  spammer: "Send short, repetitive messages. Use emotes and spam patterns.",
  analyst: "Provide detailed analysis and strategic advice. Be technical and thorough.",
};

const USERNAMES = {
  toxic: ["SaltyGamer420", "ToxicTerry", "RageQuitRick", "MadMike69"],
  helpful: ["HelpfulHank", "TutorialTom", "GuideGary", "SupportSam"],
  meme: ["MemeLord420", "DankDave", "PogChampPete", "KeanuReeves"],
  backseat: ["BackseatBob", "AdviceAndy", "ShouldaShirley", "CoachCarl"],
  hype: ["HYPEHANK", "POGPETE", "LETSGOLUKE", "WOOOWENDY"],
  lurker: ["Lurker_2847", "Silent_Steve", "Observer_01", "QuietQuinn"],
  spammer: ["SpamKing", "EmoteExpress", "CopyPastaPete", "FloodFrank"],
  analyst: ["AnalystAlex", "StrategySteve", "TacticsTim", "MetaMike"],
};

function selectPersonality(weights: PersonalityWeight[]): string {
  const totalWeight = weights.reduce((sum, p) => sum + p.weight, 0);
  if (totalWeight === 0) return "helpful";

  let random = Math.random() * totalWeight;
  for (const personality of weights) {
    random -= personality.weight;
    if (random <= 0) return personality.id;
  }

  return weights[0]?.id || "helpful";
}

function getRandomUsername(personality: string): string {
  const usernames = USERNAMES[personality as keyof typeof USERNAMES] || USERNAMES.helpful;
  return usernames[Math.floor(Math.random() * usernames.length)];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const { screenshot, personalities }: RequestBody = await req.json();

    if (!GOOGLE_AI_API_KEY) {
      throw new Error("GOOGLE_AI_API_KEY is not set");
    }

    if (!screenshot) {
      throw new Error("Screenshot is required");
    }

    const selectedPersonality = selectPersonality(personalities);
    const personalityPrompt = PERSONALITY_PROMPTS[selectedPersonality as keyof typeof PERSONALITY_PROMPTS];

    const base64Data = screenshot.split(",")[1];

    const response = await fetch(`${GEMINI_API_URL}?key=${GOOGLE_AI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are a Twitch chat user with this personality: ${personalityPrompt}

Generate a single, short chat message (1-2 sentences max) reacting to what you see on screen. Be authentic to your personality. Keep it concise and natural, like a real Twitch chat message.`,
              },
              {
                inline_data: {
                  mime_type: "image/jpeg",
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 100,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error: ${error}`);
    }

    const data = await response.json();
    const message = data.candidates?.[0]?.content?.parts?.[0]?.text || "...";

    return new Response(
      JSON.stringify({
        message: message.trim(),
        username: getRandomUsername(selectedPersonality),
        personality: selectedPersonality,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
