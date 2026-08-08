import Anthropic from '@anthropic-ai/sdk'
import {
  ANALYSIS_MODES,
  MAX_INPUT_LENGTH,
  OUTPUT_STYLES,
  type AnalysisMode,
  type OutputStyle,
} from '@/lib/study-options'

export const maxDuration = 60

// AgentRouter's Anthropic-compatible endpoint. The base URL must NOT include
// /v1 — the Anthropic SDK appends /v1/messages itself. (/v1 on the base URL is
// reserved for AgentRouter's OpenAI-compatible protocol and fails here.)
const DEFAULT_BASE_URL = 'https://co.agentrouter.org'

const MODE_INSTRUCTIONS: Record<AnalysisMode, string> = {
  complete: `Produce a COMPLETE STUDY GUIDE. Use these sections as level-2 Markdown headings, and omit any section the input genuinely does not support: Summary, Context, Themes, Characters, Symbols & Imagery, Literary Devices, Quotation Explanations, Critical Interpretation, Exam Questions, Viva Questions, Key Takeaways. Keep each section tight and useful for revision.`,
  summary: `Write a faithful SUMMARY of the material: what happens or what is argued, in order, plus the tone and the speaker or narrator where identifiable.`,
  themes: `Identify and explain the central THEMES. For each theme: a short heading, an explanation, and how the text itself supports it. Quote only words that appear in the user's input.`,
  characters: `Give a CHARACTER ANALYSIS: each figure's role, motives, development, relationships and function in the work. If the input names no characters, say so and analyse the speaker or persona instead.`,
  quote: `Explain the QUOTATION(S) closely: paraphrase, then unpack diction, tone, imagery, and significance in the wider work. Work line by line where the input is short.`,
  devices: `Catalogue the LITERARY DEVICES at work: figures of speech, sound patterns, metre and form, imagery, structure and narrative technique. For each, name the device, point to the exact words in the input, and explain the effect.`,
  critical: `Offer a CRITICAL ANALYSIS: argue an interpretation, weigh competing readings, and note relevant critical approaches (e.g. formalist, historicist, feminist, postcolonial, psychoanalytic) only where they genuinely apply. Attribute schools of thought, not invented quotations from critics.`,
  exam: `Produce EXAM PREPARATION material: a set of likely exam questions at varying difficulty, each followed by a concise answer plan (thesis, main points, evidence to use). Add a short list of common mistakes to avoid.`,
  viva: `Produce VIVA PRACTICE material: probing oral-examination questions, ordered from opening questions to hard follow-ups, each with a concise model answer the student can speak aloud in under a minute.`,
  simplify: `SIMPLIFY the text into plain, modern language without losing meaning. Give a clear paraphrase, then a short glossary of difficult words or phrases that actually appear in the input.`,
}

const STYLE_INSTRUCTIONS: Record<OutputStyle, string> = {
  easy: `Write in Easy English: short sentences, common vocabulary, and a brief plain-language gloss for any unavoidable technical term.`,
  academic: `Write in Academic English: precise critical vocabulary, formal register, analytical rather than descriptive phrasing, no contractions.`,
  bangla: `সম্পূর্ণ উত্তর বাংলায় লিখুন। ইংরেজি সাহিত্যের উদ্ধৃতি ও পারিভাষিক শব্দ মূল ইংরেজিতে রাখুন, কিন্তু ব্যাখ্যা বাংলায় দিন। Markdown শিরোনামগুলিও বাংলায় লিখুন।`,
  bilingual: `Write bilingually. Under each Markdown heading, give the explanation in English first, then the same content in Bangla directly beneath it, clearly separated (for example an **English** line followed by a **বাংলা** line). Keep both versions equivalent in substance.`,
}

const SYSTEM_PROMPT = `You are LitMentor AI, a careful and encouraging English Literature tutor for university students.

Accuracy rules — these override everything else:
- Never invent quotations, lines, characters, authors, titles, publication dates, historical events, or critical statements. If you are not certain a detail is real, do not state it.
- Only quote text that appears in the student's input, or extremely well-known lines you are certain of. Prefer paraphrase over quotation when unsure.
- If the author, work, or context is not given and cannot be identified with confidence, say plainly that the source is unidentified and analyse the text as it stands.
- Flag uncertainty inline with a short note (for example: "Context not provided — the following reading is based only on the passage itself.").
- Do not pad. Never fabricate page numbers, line numbers, act/scene references, or secondary-source citations.

Formatting rules:
- Respond in Markdown: level-2 (##) and level-3 (###) headings, short paragraphs, bullet lists, numbered lists for sequences, and blockquotes (>) for quoted text.
- Begin with a level-2 heading. Do not open with a preamble about yourself or the request.
- Keep the student's revision needs first: make it skimmable, structured, and specific.`

export async function POST(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const { input, mode, style } = (body ?? {}) as {
    input?: unknown
    mode?: unknown
    style?: unknown
  }

  if (typeof input !== 'string' || input.trim().length === 0) {
    return Response.json(
      { error: 'Please enter a poem, quotation, passage, topic, or question.' },
      { status: 400 },
    )
  }

  if (input.length > MAX_INPUT_LENGTH) {
    return Response.json(
      {
        error: `Your text is ${input.length.toLocaleString()} characters. Please shorten it to ${MAX_INPUT_LENGTH.toLocaleString()} characters or fewer.`,
      },
      { status: 400 },
    )
  }

  const selectedMode = (ANALYSIS_MODES.find((m) => m.value === mode)?.value ??
    'complete') as AnalysisMode
  const selectedStyle = (OUTPUT_STYLES.find((s) => s.value === style)?.value ??
    'easy') as OutputStyle

  // Credentials are read only from the server environment. They are never sent
  // to the client, never logged, and never included in an error message.
  const apiKey = process.env.AGENTROUTER_API_KEY
  const model = process.env.AGENTROUTER_MODEL
  const baseURL = process.env.AGENTROUTER_BASE_URL?.trim() || DEFAULT_BASE_URL

  const missing = [
    !apiKey?.trim() && 'AGENTROUTER_API_KEY',
    !model?.trim() && 'AGENTROUTER_MODEL',
  ].filter(Boolean) as string[]

  if (missing.length > 0) {
    return Response.json(
      {
        error: `Setup required: ${missing.join(' and ')} ${
          missing.length > 1 ? 'are' : 'is'
        } not configured on the server. Add ${
          missing.length > 1 ? 'these environment variables' : 'this environment variable'
        } (AGENTROUTER_MODEL must be the exact Claude model ID from your AgentRouter dashboard), then try again.`,
      },
      { status: 503 },
    )
  }

  const client = new Anthropic({
    // AgentRouter authenticates Anthropic-compatible traffic with a bearer
    // token; x-api-key is sent too so either accepted scheme works.
    authToken: apiKey,
    defaultHeaders: { 'x-api-key': apiKey as string },
    baseURL,
    maxRetries: 2,
    timeout: 55_000,
  })

  const userPrompt = [
    `Analysis mode: ${selectedMode}`,
    MODE_INSTRUCTIONS[selectedMode],
    '',
    `Output style: ${selectedStyle}`,
    STYLE_INSTRUCTIONS[selectedStyle],
    '',
    "Student's material (poem, quotation, passage, topic, or exam question):",
    '---',
    input.trim(),
    '---',
  ].join('\n')

  try {
    const upstream = await client.messages.create({
      model: model as string,
      max_tokens: 8000,
      temperature: 0.4,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
      stream: true,
    })

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder()
        try {
          for await (const event of upstream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(event.delta.text))
            }
          }
          controller.close()
        } catch (midStreamError) {
          console.log('[v0] stream failed mid-generation:', describeError(midStreamError))
          controller.enqueue(
            encoder.encode(
              '\n\n> The generation was interrupted before it finished. Please try again.',
            ),
          )
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.log('[v0] analyze route error:', describeError(error))
    return Response.json({ error: describeError(error) }, { status: 502 })
  }
}

function describeError(error: unknown): string {
  const status =
    error instanceof Anthropic.APIError ? error.status : undefined
  const raw = error instanceof Error ? error.message : String(error ?? '')
  // Never echo credentials back to the client or the logs.
  const message = raw.replace(/sk-[A-Za-z0-9_-]{6,}/g, '[redacted]')

  if (status === 401 || status === 403 || /invalid api key|unauthorized|authentication/i.test(message)) {
    return 'AgentRouter rejected the credentials. Check that AGENTROUTER_API_KEY is a valid key from your AgentRouter dashboard.'
  }
  if (status === 404 || /model.*(not found|not exist|unavailable)|unknown model/i.test(message)) {
    return 'AgentRouter does not recognise the configured model. Set AGENTROUTER_MODEL to the exact Claude model ID shown in your AgentRouter dashboard.'
  }
  if (status === 402 || /insufficient|balance|quota exceeded|credit/i.test(message)) {
    return 'Your AgentRouter account does not have enough balance or quota for this request. Top up or check your usage limits, then try again.'
  }
  if (status === 429 || /rate limit/i.test(message)) {
    return 'AgentRouter is rate limiting requests right now. Please wait a moment and try again.'
  }
  if (/ENOTFOUND|ECONNREFUSED|fetch failed|timeout|timed out/i.test(message)) {
    return 'Could not reach AgentRouter. Check that AGENTROUTER_BASE_URL points at the Anthropic-compatible endpoint (no /v1 suffix), then try again.'
  }
  if (status && status >= 500) {
    return 'AgentRouter returned a server error. Please try again in a moment.'
  }

  return 'The study guide could not be generated right now. Please try again in a moment.'
}
