/**
 * Simple rule-based classifier to categorize emails.
 * For better accuracy replace classifyWithLLM with a call to an LLM (OpenAI).
 */
export function classifyEmail(text?: string, subject?: string) {
  const s = ((subject || '') + '\n' + (text || '')).toLowerCase();
  if (!s) return 'Spam';
  if (s.includes('unsubscribe') || s.includes('buy now') || s.includes('free') && s.includes('trial')) return 'Spam';
  if (s.includes('out of office') || s.includes('away from')) return 'Out of Office';
  if (s.includes('congrat') || s.includes('shortlist') || s.includes('interview') || s.includes('available') && s.includes('time')) return 'Interested';
  if (s.includes('not interested') || s.includes('thank you for your interest') || s.includes('no longer')) return 'Not Interested';
  if (s.includes('meeting') || s.includes('schedule') || s.includes('book')) return 'Meeting Booked';
  return 'Interested';
}
