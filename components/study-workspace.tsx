'use client'

import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Loader2,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { StudyMarkdown } from '@/components/study-markdown'
import { Button } from '@/components/ui/button'
import {
  ANALYSIS_MODES,
  EXAMPLE_PROMPTS,
  LOADING_MESSAGES,
  MAX_INPUT_LENGTH,
  OUTPUT_STYLES,
  modeLabel,
  styleLabel,
  type AnalysisMode,
  type OutputStyle,
} from '@/lib/study-options'

export function StudyWorkspace() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<AnalysisMode>('complete')
  const [style, setStyle] = useState<OutputStyle>('easy')
  const [result, setResult] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0])
  const [resultMeta, setResultMeta] = useState<{
    mode: AnalysisMode
    style: OutputStyle
  } | null>(null)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const isSubmittingRef = useRef(false)

  const remaining = MAX_INPUT_LENGTH - input.length
  const isEmpty = input.trim().length === 0

  useEffect(() => {
    if (!isLoading) return
    let index = 0
    setLoadingMessage(LOADING_MESSAGES[0])
    const id = window.setInterval(() => {
      index = (index + 1) % LOADING_MESSAGES.length
      setLoadingMessage(LOADING_MESSAGES[index])
    }, 3200)
    return () => window.clearInterval(id)
  }, [isLoading])

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(id)
  }, [copied])

  async function generate() {
    if (isSubmittingRef.current) return

    if (isEmpty) {
      setError('Please enter a poem, quotation, passage, topic, or exam question first.')
      textareaRef.current?.focus()
      return
    }

    if (input.length > MAX_INPUT_LENGTH) {
      setError(
        `Your text is ${input.length.toLocaleString()} characters. Please shorten it to ${MAX_INPUT_LENGTH.toLocaleString()} characters or fewer.`,
      )
      textareaRef.current?.focus()
      return
    }

    isSubmittingRef.current = true
    setIsLoading(true)
    setError(null)
    setResult('')
    setResultMeta({ mode, style })

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, mode, style }),
      })

      if (!response.ok || !response.body) {
        let message =
          'The study guide could not be generated right now. Please try again in a moment.'
        try {
          const data = (await response.json()) as { error?: string }
          if (data?.error) message = data.error
        } catch {
          // keep the default message
        }
        throw new Error(message)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let text = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        text += decoder.decode(value, { stream: true })
        setResult(text)
      }

      if (text.trim().length === 0) {
        throw new Error('No study guide was returned. Please try generating again.')
      }

      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      console.log('[v0] generate failed:', err)
      setResult('')
      setResultMeta(null)
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsLoading(false)
      isSubmittingRef.current = false
    }
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch (err) {
      console.log('[v0] copy failed:', err)
      setError('Copying is blocked in this browser. You can download the guide instead.')
    }
  }

  function downloadResult() {
    const header = resultMeta
      ? `LitMentor AI — ${modeLabel(resultMeta.mode)} (${styleLabel(resultMeta.style)})\n\n`
      : 'LitMentor AI\n\n'
    const blob = new Blob([header + result], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `litmentor-${resultMeta?.mode ?? 'study'}-guide.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  function startNew() {
    setResult('')
    setResultMeta(null)
    setError(null)
    setInput('')
    textareaRef.current?.focus()
  }

  return (
    <section id="workspace" className="scroll-mt-20 border-t border-border bg-muted/40">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-14 sm:px-6 lg:py-20">
        <header className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">
            Study workspace
          </span>
          <h2 className="font-serif text-2xl text-balance sm:text-3xl">
            Paste your text, choose how to study it
          </h2>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            A poem, a quotation, a passage, a topic, or an exam question — LitMentor AI
            works from what you provide and tells you when context is missing.
          </p>
        </header>

        <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="study-input" className="text-sm font-medium">
                Your text or question
              </label>
              <span
                className={`font-mono text-xs ${
                  remaining < 0
                    ? 'text-destructive'
                    : remaining < 500
                      ? 'text-accent-foreground'
                      : 'text-muted-foreground'
                }`}
                aria-live="polite"
              >
                {input.length.toLocaleString()} / {MAX_INPUT_LENGTH.toLocaleString()}
              </span>
            </div>
            <textarea
              id="study-input"
              ref={textareaRef}
              value={input}
              onChange={(event) => {
                setInput(event.target.value)
                if (error) setError(null)
              }}
              maxLength={MAX_INPUT_LENGTH}
              rows={10}
              spellCheck={false}
              placeholder={
                'e.g. Shall I compare thee to a summer’s day?\nThou art more lovely and more temperate…\n\nOr: “Discuss the role of fate in Tess of the d’Urbervilles.”'
              }
              aria-describedby="study-input-help"
              className="w-full resize-y rounded-lg border border-input bg-background px-3 py-3 font-serif text-[0.95rem] leading-relaxed outline-none placeholder:font-sans placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
            />
            <p id="study-input-help" className="text-xs text-muted-foreground">
              Up to {MAX_INPUT_LENGTH.toLocaleString()} characters. Add the author and
              title when you know them for sharper analysis.
            </p>
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-medium">Analysis mode</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ANALYSIS_MODES.map((option) => (
                <label
                  key={option.value}
                  className="group relative flex cursor-pointer flex-col gap-0.5 rounded-lg border border-border bg-background p-3 transition-colors has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/40 hover:border-accent/60"
                >
                  <input
                    type="radio"
                    name="analysis-mode"
                    value={option.value}
                    checked={mode === option.value}
                    onChange={() => setMode(option.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {option.hint}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-medium">Output style</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {OUTPUT_STYLES.map((option) => (
                <label
                  key={option.value}
                  className="group relative flex cursor-pointer flex-col gap-0.5 rounded-lg border border-border bg-background p-3 transition-colors has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/40 hover:border-accent/60"
                >
                  <input
                    type="radio"
                    name="output-style"
                    value={option.value}
                    checked={style === option.value}
                    onChange={() => setStyle(option.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {option.hint}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Selected: <span className="font-medium text-foreground">{modeLabel(mode)}</span>{' '}
              · <span className="font-medium text-foreground">{styleLabel(style)}</span>
            </p>
            <Button
              size="lg"
              onClick={generate}
              disabled={isLoading || isEmpty}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {isLoading ? 'Generating…' : 'Generate Study Guide'}
            </Button>
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span className="leading-relaxed">{error}</span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Try an example</h3>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example.title}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setInput(example.text)
                  setMode(example.mode)
                  setError(null)
                  textareaRef.current?.focus()
                }}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-card-foreground transition-colors outline-none hover:border-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
              >
                {example.title}
              </button>
            ))}
          </div>
        </div>

        {isLoading && result.length === 0 ? (
          <div
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="size-4 animate-spin text-accent" />
            {loadingMessage}
          </div>
        ) : null}

        {result.length > 0 ? (
          <article
            ref={resultRef}
            className="scroll-mt-20 rounded-xl border border-border bg-card shadow-sm"
          >
            <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex flex-col gap-1">
                <h3 className="font-serif text-lg">
                  {resultMeta ? modeLabel(resultMeta.mode) : 'Study Guide'}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {resultMeta ? styleLabel(resultMeta.style) : ''}
                  {isLoading ? ' · writing…' : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <Button variant="outline" size="sm" onClick={copyResult} disabled={isLoading}>
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  disabled={isLoading}
                >
                  <Printer className="size-3.5" />
                  Print
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadResult}
                  disabled={isLoading}
                >
                  <Download className="size-3.5" />
                  Download TXT
                </Button>
                <Button variant="secondary" size="sm" onClick={startNew} disabled={isLoading}>
                  <RotateCcw className="size-3.5" />
                  Start New Analysis
                </Button>
              </div>
            </div>
            <div id="study-result" className="p-4 sm:p-6">
              <StudyMarkdown content={result} />
              {isLoading ? (
                <span className="mt-2 inline-block h-4 w-2 animate-pulse bg-accent align-middle" />
              ) : null}
            </div>
          </article>
        ) : null}
      </div>
    </section>
  )
}
