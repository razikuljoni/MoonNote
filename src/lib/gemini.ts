export interface TransformOptions {
  text: string;
  action: 'summarize' | 'fix_grammar' | 'extract_tasks' | 'expand' | 'shorten' | 'change_tone' | 'translate' | 'generate_tags' | 'auto_title' | 'deep_analysis';
  tone?: 'professional' | 'casual' | 'creative' | 'academic' | 'concise' | 'inspirational';
  targetLanguage?: string;
  noteTitle?: string;
  speedPreference?: 'fast' | 'balanced' | 'pro';
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'model';
  content: string;
  timestamp?: string;
  sources?: Array<{ title: string; url: string }>;
  places?: Array<{ title: string; uri?: string }>;
}

export interface GroundedSource {
  title: string;
  url: string;
}

export interface GroundedPlace {
  title: string;
  uri?: string;
}

export async function checkAIStatus(): Promise<{ configured: boolean; models: Record<string, string> }> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) throw new Error('Status request failed');
    return await res.json();
  } catch (e) {
    return { configured: false, models: {} };
  }
}

export async function transformNoteContent(options: TransformOptions): Promise<{ result: string; modelUsed: string }> {
  const res = await fetch('/api/ai/transform', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to process AI transformation');
  }

  return await res.json();
}

export async function sendAIChat(
  messages: Array<{ role: 'user' | 'model'; content: string }>,
  systemInstruction?: string,
  model?: 'gemini-3.5-flash' | 'gemini-3.1-pro-preview' | 'gemini-3.1-flash-lite',
  noteContext?: any
): Promise<{ reply: string; modelUsed: string }> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      systemInstruction,
      model,
      noteContext,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to complete AI chat');
  }

  return await res.json();
}

export async function searchGroundedResearch(
  query: string,
  noteContext?: any
): Promise<{ result: string; sources: GroundedSource[]; webSearchQueries?: string[]; modelUsed: string }> {
  const res = await fetch('/api/ai/search-grounded', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, noteContext }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Google Search Grounding failed');
  }

  return await res.json();
}

export async function mapsGroundedPlaces(
  query: string,
  location?: string,
  noteContext?: any
): Promise<{ result: string; places: GroundedPlace[]; modelUsed: string }> {
  const res = await fetch('/api/ai/maps-grounded', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, location, noteContext }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Google Maps Grounding failed');
  }

  return await res.json();
}

export async function convertVoiceToNote(
  transcript?: string,
  audioBase64?: string,
  mimeType?: string
): Promise<{ title: string; content: string; tag: string; checklistItems: string[]; modelUsed: string }> {
  const res = await fetch('/api/ai/voice-to-note', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, audioBase64, mimeType }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to process voice note');
  }

  return await res.json();
}
