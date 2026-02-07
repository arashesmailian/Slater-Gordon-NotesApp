import type { Task } from '@/types/task';

/**
 * AI is called via the backend so the Gemini API key stays server-side.
 * Backend expects GEMINI_API_KEY in its environment (e.g. backend/.env).
 */

const API_BASE = 'http://localhost:8000';

/** Turn long API errors (e.g. quota) into a short message for the UI */
function toUserMessage(detail: string): string {
  const lower = detail.toLowerCase();
  if (lower.includes('quota') || lower.includes('rate limit') || lower.includes('retry in')) {
    return 'Gemini free-tier limit reached. Wait about 30 seconds and try again, or check your quota at https://ai.google.dev/gemini-api/docs/rate-limits';
  }
  return detail;
}

export async function summarizeTasks(tasks: Task[]): Promise<string> {
  const res = await fetch(`${API_BASE}/ai/summarize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tasks }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const detail = (err as { detail?: string }).detail || `AI error: ${res.statusText}`;
    throw new Error(toUserMessage(detail));
  }
  const data = (await res.json()) as { summary: string };
  return data.summary;
}

/**
 * Stream chat reply from backend SSE endpoint.
 * Yields text chunks. Throws on stream error or "data: ERROR: ..." line.
 */
export async function* chatAboutTasksStream(
  tasks: Task[],
  userMessage: string
): AsyncGenerator<string, void, unknown> {
  const res = await fetch(`${API_BASE}/ai/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tasks, message: userMessage }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const detail = (err as { detail?: string }).detail || `AI error: ${res.statusText}`;
    throw new Error(toUserMessage(detail));
  }
  const reader = res.body?.getReader();
  if (!reader) throw new Error('No response body');
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') return;
          if (payload.startsWith('ERROR: ')) {
            throw new Error(payload.slice(7));
          }
          try {
            const data = JSON.parse(payload) as { text?: string };
            if (data.text) yield data.text;
          } catch {
            // ignore malformed JSON
          }
        }
      }
    }
    if (buffer.startsWith('data: ')) {
      const payload = buffer.slice(6).trim();
      if (payload === '[DONE]') return;
      if (payload.startsWith('ERROR: ')) throw new Error(payload.slice(7));
      try {
        const data = JSON.parse(payload) as { text?: string };
        if (data.text) yield data.text;
      } catch {
        // ignore
      }
    }
  } finally {
    reader.releaseLock();
  }
}
