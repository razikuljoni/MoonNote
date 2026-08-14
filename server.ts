import express from "express";
import http from "http";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API: Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API: AI Status & capabilities
  app.get("/api/ai/status", (req, res) => {
    const hasKey = !!process.env.GEMINI_API_KEY;
    res.json({
      configured: hasKey,
      models: {
        pro: "gemini-3.1-pro-preview",
        flash: "gemini-3.5-flash",
        lite: "gemini-3.1-flash-lite",
        live: "gemini-3.1-flash-live-preview",
      },
      capabilities: [
        "content_transform",
        "interactive_chat",
        "google_search_grounding",
        "google_maps_grounding",
        "voice_live_stream",
        "audio_transcription",
      ],
    });
  });

  // API: Transform Note Content (Summarize, Grammar, Tasks, Tone, Translate, Expand, Shorten, Tags)
  app.post("/api/ai/transform", async (req, res) => {
    try {
      const { text, action, tone, targetLanguage, noteTitle, speedPreference } = req.body;

      if (!text && action !== "auto_title") {
        return res.status(400).json({ error: "Text content is required" });
      }

      const ai = getAI();

      // Select proper model based on task complexity
      let model = "gemini-3.5-flash";
      if (speedPreference === "fast" || action === "auto_title" || action === "generate_tags" || action === "fix_grammar") {
        model = "gemini-3.1-flash-lite";
      } else if (speedPreference === "pro" || action === "deep_analysis" || action === "restructure") {
        model = "gemini-3.1-pro-preview";
      }

      let systemInstruction = "You are an expert AI productivity assistant for Moonnote, a modern note-taking app. Produce clear, polished, high-value responses without markdown wrapping fluff.";
      let prompt = "";

      switch (action) {
        case "summarize":
          prompt = `Summarize the following note clearly. Include an executive summary (2-3 sentences) followed by bulleted key takeaways:\n\n${text}`;
          break;
        case "fix_grammar":
          prompt = `Proofread and polish the following text. Correct grammar, spelling, punctuation, and phrasing while preserving the original meaning and tone. Return ONLY the polished text:\n\n${text}`;
          break;
        case "extract_tasks":
          prompt = `Extract all actionable tasks, to-dos, follow-ups, and action items from this text. Return a clean bulleted list of actionable checklist items:\n\n${text}`;
          break;
        case "expand":
          prompt = `Expand upon the ideas in this note with more detail, structured examples, and helpful insights while keeping the formatting clean and organized:\n\n${text}`;
          break;
        case "shorten":
          prompt = `Condense and distill this note into its most concise, impactful form without losing essential information:\n\n${text}`;
          break;
        case "change_tone":
          prompt = `Rewrite the following text in a ${tone || "professional"} tone:\n\n${text}`;
          break;
        case "translate":
          prompt = `Translate the following text into ${targetLanguage || "English"} accurately and naturally:\n\n${text}`;
          break;
        case "generate_tags":
          prompt = `Suggest 3 to 5 relevant category tags and hashtags for this note. Return them as a JSON array of strings, e.g. ["#Work", "#Ideas", "#Project"]. Note content:\n\nTitle: ${noteTitle || ""}\nContent: ${text}`;
          break;
        case "auto_title":
          prompt = `Generate a short, punchy, descriptive title (maximum 6 words) for this note content. Do not include quotes:\n\n${text}`;
          break;
        default:
          prompt = `Analyze and enhance the following text:\n\n${text}`;
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const resultText = response.text || "";
      res.json({ result: resultText, modelUsed: model });
    } catch (error: any) {
      console.error("Error in /api/ai/transform:", error);
      res.status(500).json({ error: error.message || "Failed to transform content" });
    }
  });

  // API: Multi-turn Chat with Note Context & Personas
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages, systemInstruction, model: requestedModel, noteContext } = req.body;

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const ai = getAI();
      const model = requestedModel || "gemini-3.5-flash";

      let baseSystem = systemInstruction || "You are Moonnote AI, an intelligent, empathetic, and exceptionally capable personal note assistant and brainstorming companion.";
      if (noteContext) {
        baseSystem += `\n\n[Active Note Context]\nTitle: ${noteContext.title || "Untitled"}\nCategory: ${noteContext.tag || "General"}\nContent:\n${noteContext.content || "(empty)"}\nChecklist Items: ${JSON.stringify(noteContext.checklistItems || [])}`;
      }

      // Convert conversation messages to Gemini format
      const contents = messages.map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content || m.text || "" }],
      }));

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: baseSystem,
          temperature: 0.7,
        },
      });

      res.json({
        reply: response.text || "",
        modelUsed: model,
      });
    } catch (error: any) {
      console.error("Error in /api/ai/chat:", error);
      res.status(500).json({ error: error.message || "Failed to complete chat" });
    }
  });

  // API: Google Search Grounding
  app.post("/api/ai/search-grounded", async (req, res) => {
    try {
      const { query, noteContext } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query is required for search grounding" });
      }

      const ai = getAI();
      const model = "gemini-3.5-flash";

      let prompt = `User Query / Research Request: ${query}`;
      if (noteContext) {
        prompt += `\n\nContext from current note (${noteContext.title || "Note"}):\n${noteContext.content || ""}`;
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction: "You are a real-time research assistant. Use Google Search to provide up-to-date facts, accurate data, citations, and reference links for the user's note-taking needs.",
        },
      });

      const text = response.text || "";
      // Extract grounding metadata chunks and search queries
      const metadata = (response.candidates?.[0] as any)?.groundingMetadata;
      const sources: Array<{ title: string; url: string }> = [];

      if (metadata?.groundingChunks) {
        for (const chunk of metadata.groundingChunks) {
          if (chunk.web?.uri) {
            sources.push({
              title: chunk.web.title || new URL(chunk.web.uri).hostname,
              url: chunk.web.uri,
            });
          }
        }
      }

      res.json({
        result: text,
        sources,
        webSearchQueries: metadata?.webSearchQueries || [],
        modelUsed: model,
      });
    } catch (error: any) {
      console.error("Error in /api/ai/search-grounded:", error);
      res.status(500).json({ error: error.message || "Search grounding failed" });
    }
  });

  // API: Google Maps Grounding
  app.post("/api/ai/maps-grounded", async (req, res) => {
    try {
      const { query, location, noteContext } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query is required for maps grounding" });
      }

      const ai = getAI();
      const model = "gemini-3.5-flash";

      let prompt = `Find places, locations, or travel recommendations for: ${query}`;
      if (location) {
        prompt += ` in or near ${location}`;
      }
      if (noteContext) {
        prompt += `\n\nNote Context (${noteContext.title || "Trip/Place Note"}):\n${noteContext.content || ""}`;
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          systemInstruction: "You are a smart location and travel companion. Use Google Maps data to provide accurate place details, addresses, ratings, and practical travel advice.",
        },
      });

      const text = response.text || "";
      const metadata = (response.candidates?.[0] as any)?.groundingMetadata;
      const places: Array<{ title: string; uri?: string }> = [];

      if (metadata?.groundingChunks) {
        for (const chunk of metadata.groundingChunks) {
          if (chunk.maps?.placeName || chunk.web?.title) {
            places.push({
              title: chunk.maps?.placeName || chunk.web?.title || "Place",
              uri: chunk.maps?.uri || chunk.web?.uri,
            });
          }
        }
      }

      res.json({
        result: text,
        places,
        modelUsed: model,
      });
    } catch (error: any) {
      console.error("Error in /api/ai/maps-grounded:", error);
      res.status(500).json({ error: error.message || "Maps grounding failed" });
    }
  });

  // API: Voice / Audio Memo to Structured Note
  app.post("/api/ai/voice-to-note", async (req, res) => {
    try {
      const { transcript, audioBase64, mimeType } = req.body;

      const ai = getAI();
      const model = "gemini-3.5-flash";

      let contents: any[] = [];
      if (audioBase64) {
        contents = [
          {
            inlineData: {
              data: audioBase64,
              mimeType: mimeType || "audio/webm",
            },
          },
          {
            text: "Transcribe this audio memo carefully and structure it into a clean, beautifully formatted Moonnote with: 1) A clear title, 2) Polished summary / content, 3) Actionable checklist items if any tasks were mentioned, 4) Suggested tag.",
          },
        ];
      } else if (transcript) {
        contents = [
          {
            text: `Take this spoken transcript and transform it into a structured note with a clear title, organized summary, actionable checklist items, and an appropriate category tag:\n\n"${transcript}"`,
          },
        ];
      } else {
        return res.status(400).json({ error: "Either transcript or audioBase64 is required" });
      }

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: "You are Moonnote Voice Intelligence. Transform voice memos into polished, structured notes. Provide a JSON response with keys: title (string), content (string), tag (string), checklistItems (array of strings).",
          responseMimeType: "application/json",
        },
      });

      let parsed: any = {};
      try {
        parsed = JSON.parse(response.text || "{}");
      } catch {
        parsed = {
          title: "Voice Note",
          content: response.text || transcript || "",
          tag: "Voice",
          checklistItems: [],
        };
      }

      res.json({
        title: parsed.title || "Voice Memo",
        content: parsed.content || "",
        tag: parsed.tag || "Voice",
        checklistItems: Array.isArray(parsed.checklistItems) ? parsed.checklistItems : [],
        modelUsed: model,
      });
    } catch (error: any) {
      console.error("Error in /api/ai/voice-to-note:", error);
      res.status(500).json({ error: error.message || "Voice note generation failed" });
    }
  });

  // Vite middleware in development vs Static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const httpServer = http.createServer(app);

  // WebSocket Server for Real-time Voice Live API (gemini-3.1-flash-live-preview)
  const wss = new WebSocketServer({ server: httpServer, path: "/api/live-stream" });

  wss.on("connection", (clientWs: WebSocket) => {
    console.log("Client connected to Live Voice Stream");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      clientWs.send(JSON.stringify({ type: "error", message: "GEMINI_API_KEY is not configured on the server." }));
      clientWs.close();
      return;
    }

    // Connect to Gemini Live API Bidi WebSocket
    const geminiWsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${apiKey}`;
    let geminiWs: WebSocket | null = null;

    try {
      geminiWs = new WebSocket(geminiWsUrl);

      geminiWs.on("open", () => {
        console.log("Connected to Gemini Live API backend");
        clientWs.send(JSON.stringify({ type: "ready", model: "gemini-3.1-flash-live-preview" }));
      });

      geminiWs.on("message", (data: any) => {
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(data.toString());
        }
      });

      geminiWs.on("error", (err) => {
        console.error("Gemini Live WebSocket error:", err.message);
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(JSON.stringify({ type: "error", message: "Gemini Live API error: " + err.message }));
        }
      });

      geminiWs.on("close", (code, reason) => {
        console.log("Gemini Live WebSocket closed:", code, reason.toString());
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(JSON.stringify({ type: "close", code, reason: reason.toString() }));
        }
      });

      clientWs.on("message", (message: any) => {
        if (geminiWs && geminiWs.readyState === WebSocket.OPEN) {
          geminiWs.send(message.toString());
        }
      });

      clientWs.on("close", () => {
        if (geminiWs && geminiWs.readyState === WebSocket.OPEN) {
          geminiWs.close();
        }
      });
    } catch (e: any) {
      console.error("Live streaming proxy error:", e);
      clientWs.send(JSON.stringify({ type: "error", message: e.message }));
    }
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Moonnote fullstack server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
