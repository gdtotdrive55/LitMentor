import { BookOpen, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LitMentorLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground',
        className,
      )}
      aria-hidden="true"
    >
      <BookOpen className="size-5" strokeWidth={1.75} />
      <Sparkles className="absolute -top-1 -right-1 size-4 text-accent" strokeWidth={2} />
    </span>
  )
}
