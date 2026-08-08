import { createGoogle } from '@ai-sdk/google'
import { streamText } from 'ai'
import {
  ANALYSIS_MODES,
  MAX_INPUT_LENGTH,
  OUTPUT_STYLES,
  type AnalysisMode,
  type OutputStyle,
} from '@/lib/study-options'

export const maxDuration = 60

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

  // The Gemini key is read only from the server environment and never sent to the client.
  const geminiApiKey = process.env.GEMINI_API_KEY

  // With a key, call the Gemini API directly. Without one, fall back to the
  // Vercel AI Gateway, which serves the same Gemini models on Vercel.
  const model = geminiApiKey
    ? createGoogle({ apiKey: geminiApiKey })('gemini-2.5-flash')
    : 'google/gemini-2.5-flash'

  // Surface upstream failures as clean JSON errors instead of empty streams.
  let streamError: unknown
  try {
    const result = streamText({
      model,
      system: SYSTEM_PROMPT,
      prompt: [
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
      ].join('\n'),
      temperature: 0.4,
      // textStream ends silently on an upstream failure, so capture the real
      // cause here and rethrow it below as a proper JSON error.
      onError({ error }) {
        console.log('[v0] streamText error:', error)
        streamError = error
      },
    })

    const iterator = result.textStream[Symbol.asyncIterator]()

    // Pull the first chunk so an upstream failure (bad key, denied project,
    // quota) is reported as a JSON error instead of an empty 200 stream.
    const first = await iterator.next()
    if (first.done && streamError) throw streamError

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder()
        try {
          if (!first.done) {
            controller.enqueue(encoder.encode(first.value))
            let next = await iterator.next()
            while (!next.done) {
              controller.enqueue(encoder.encode(next.value))
              next = await iterator.next()
            }
          }
          if (streamError) {
            controller.enqueue(
              encoder.encode(
                '\n\n> The generation was interrupted before it finished. Please try again.',
              ),
            )
          }
          controller.close()
        } catch (midStreamError) {
          console.log('[v0] stream failed mid-generation:', midStreamError)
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
    console.log('[v0] analyze route error:', error)
    return Response.json({ error: describeError(error) }, { status: 502 })
  }
}

function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? '')

  if (/credit card|customer_verification_required/i.test(message)) {
    return 'The AI provider rejected the request: no GEMINI_API_KEY is configured, and the Vercel AI Gateway fallback needs billing enabled. Add a GEMINI_API_KEY environment variable to fix this.'
  }
  if (/denied access|permission_denied/i.test(message)) {
    return 'Google denied this API key access to text generation (PERMISSION_DENIED). The key is valid, but the Google Cloud project behind it is not allowed to call the Gemini API. Create a fresh key in Google AI Studio (aistudio.google.com/apikey) on a project with the Generative Language API enabled, then update GEMINI_API_KEY.'
  }
  if (/api key not valid|api_key_invalid|invalid authentication|unauthenticated|401/i.test(message)) {
    return 'Google rejected the API key. Check that GEMINI_API_KEY is a valid Gemini API key from Google AI Studio.'
  }
  if (/quota|rate limit|429|resource_exhausted/i.test(message)) {
    return 'The AI provider is rate limited right now. Please wait a moment and try again.'
  }
  if (/safety|blocked/i.test(message)) {
    return 'The provider blocked this request. Try rephrasing or shortening your text.'
  }

  return 'The study guide could not be generated right now. Please try again in a moment.'
}
