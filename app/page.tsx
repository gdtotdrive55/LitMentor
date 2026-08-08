import { LandingHero } from '@/components/landing-hero'
import { StudyWorkspace } from '@/components/study-workspace'

export default function Home() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <LandingHero />
      <StudyWorkspace />
      <footer className="border-t border-border bg-background print:hidden">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs text-muted-foreground">
            LitMentor AI · A study aid, not a substitute for reading the text.
          </p>
          <p className="text-xs text-muted-foreground">
            Always verify quotations and factual details against your edition.
          </p>
        </div>
      </footer>
    </main>
  )
}
