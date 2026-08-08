export const MAX_INPUT_LENGTH = 8000

export type AnalysisMode =
  | 'complete'
  | 'summary'
  | 'themes'
  | 'characters'
  | 'quote'
  | 'devices'
  | 'critical'
  | 'exam'
  | 'viva'
  | 'simplify'

export type OutputStyle = 'easy' | 'academic' | 'bangla' | 'bilingual'

export const ANALYSIS_MODES: {
  value: AnalysisMode
  label: string
  hint: string
}[] = [
  {
    value: 'complete',
    label: 'Complete Study Guide',
    hint: 'Full breakdown: context, themes, devices, exam prep',
  },
  { value: 'summary', label: 'Summary', hint: 'Clear, faithful overview' },
  { value: 'themes', label: 'Themes', hint: 'Central ideas with textual support' },
  {
    value: 'characters',
    label: 'Character Analysis',
    hint: 'Motives, arcs, relationships',
  },
  {
    value: 'quote',
    label: 'Quote Explanation',
    hint: 'Line-by-line meaning and significance',
  },
  {
    value: 'devices',
    label: 'Literary Devices',
    hint: 'Imagery, metre, figures of speech',
  },
  {
    value: 'critical',
    label: 'Critical Analysis',
    hint: 'Critical lenses and interpretations',
  },
  {
    value: 'exam',
    label: 'Exam Questions',
    hint: 'Practice questions with answer plans',
  },
  {
    value: 'viva',
    label: 'Viva Questions',
    hint: 'Oral defence questions and model replies',
  },
  {
    value: 'simplify',
    label: 'Simplify Text',
    hint: 'Plain-language paraphrase',
  },
]

export const OUTPUT_STYLES: {
  value: OutputStyle
  label: string
  hint: string
}[] = [
  { value: 'easy', label: 'Easy English', hint: 'Simple, clear sentences' },
  {
    value: 'academic',
    label: 'Academic English',
    hint: 'Scholarly register and terminology',
  },
  { value: 'bangla', label: 'Bangla', hint: 'সম্পূর্ণ বাংলায় ব্যাখ্যা' },
  {
    value: 'bilingual',
    label: 'Bangla + English',
    hint: 'Each point in both languages',
  },
]

export const EXAMPLE_PROMPTS: {
  title: string
  mode: AnalysisMode
  text: string
}[] = [
  {
    title: 'Ode to a Nightingale — opening lines',
    mode: 'quote',
    text: 'My heart aches, and a drowsy numbness pains\nMy sense, as though of hemlock I had drunk,\nOr emptied some dull opiate to the drains\nOne minute past, and Lethe-wards had sunk.',
  },
  {
    title: 'Hamlet: the delay in revenge',
    mode: 'critical',
    text: "Discuss why Hamlet delays killing Claudius. Consider his soliloquies, the play-within-a-play, and the difference between thought and action in the tragedy.",
  },
  {
    title: 'Themes in Things Fall Apart',
    mode: 'themes',
    text: "Analyse the major themes of Chinua Achebe's Things Fall Apart, especially the collision of Igbo tradition with colonial authority and Okonkwo's idea of masculinity.",
  },
  {
    title: 'Viva practice: Romantic poetry',
    mode: 'viva',
    text: 'Prepare me for a viva on English Romantic poetry: Wordsworth, Coleridge, Keats, Shelley and Byron — their ideas about nature, imagination and the poet.',
  },
  {
    title: 'Exam question: modernist fiction',
    mode: 'exam',
    text: 'How does stream-of-consciousness narration shape the reader\u2019s experience of time in modernist fiction? Give me exam questions and answer plans.',
  },
  {
    title: 'Simplify: Shakespeare Sonnet 18',
    mode: 'simplify',
    text: 'Shall I compare thee to a summer\u2019s day?\nThou art more lovely and more temperate:\nRough winds do shake the darling buds of May,\nAnd summer\u2019s lease hath all too short a date.',
  },
]

export const LOADING_MESSAGES = [
  'Reading your passage closely…',
  'Tracing themes and imagery…',
  'Weighing critical interpretations…',
  'Drafting your study guide…',
  'Polishing the final notes…',
]

export function modeLabel(mode: AnalysisMode) {
  return ANALYSIS_MODES.find((m) => m.value === mode)?.label ?? 'Study Guide'
}

export function styleLabel(style: OutputStyle) {
  return OUTPUT_STYLES.find((s) => s.value === style)?.label ?? 'Easy English'
}
