import { GraduationCap, MessageSquareQuote, PenLine, Quote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LitMentorLogo } from '@/components/lit-mentor-logo'
import { ThemeToggle } from '@/components/theme-toggle'

const FEATURES = [
  {
    icon: PenLine,
    title: 'Text Analysis',
    description:
      'Break a poem or passage into its summary, themes, imagery and structure, grounded only in the words you provide.',
  },
  {
    icon: Quote,
    title: 'Quote Explanation',
    description:
      'Unpack a quotation line by line — diction, tone, and why it matters in the wider work.',
  },
  {
    icon: GraduationCap,
    title: 'Exam Preparation',
    description:
      'Get likely exam questions with answer plans, the evidence to cite, and the mistakes to avoid.',
  },
  {
    icon: MessageSquareQuote,
    title: 'Viva Practice',
    description:
      'Rehearse oral defence with graded questions and model answers you can say out loud.',
  },
]

export function LandingHero() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <LitMentorLogo />
          <span className="font-serif text-lg font-bold tracking-tight">LitMentor AI</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
        <div className="flex max-w-3xl flex-col gap-5">
          <span className="w-fit rounded-full border border-accent/50 bg-accent/10 px-3 py-1 font-mono text-xs tracking-[0.15em] uppercase text-accent-foreground">
            For university literature students
          </span>
          <h1 className="font-serif text-4xl leading-tight text-balance sm:text-5xl">
            Understand literature. Think critically. Write confidently.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            LitMentor AI is a study companion for English Literature. Paste a poem,
            quotation, passage, topic or exam question and get a structured study guide —
            themes, characters, literary devices, critical readings, and exam and viva
            practice — in Easy English, Academic English, or Bangla.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" nativeButton={false} render={<a href="#workspace" />}>
              Start Studying
            </Button>
            <span className="text-xs text-muted-foreground">
              No sign-up. Nothing saved. Answers stay grounded in your text.
            </span>
          </div>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <feature.icon className="size-5 text-accent" strokeWidth={1.75} />
              <h2 className="font-serif text-base font-bold">{feature.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
