/** Shared between the form (client) and the route handler (server). No extra dependency needed. */
export const PROJECT_TYPES = ['booking', 'dashboard', 'pwa', 'ai', 'other'] as const;
export const BUDGETS = ['lt5', '5to15', '15to30', 'gt30', 'unsure'] as const;
export const TIMELINES = ['asap', '1to3', '3to6', 'flexible'] as const;

export type ContactInput = {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
  /** Honeypot: must stay empty */
  website: string;
  locale: string;
};

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns translation keys (under contact.errors), not messages, so both languages work. */
export function validateContact(d: Partial<ContactInput>): ContactErrors {
  const e: ContactErrors = {};
  if (!d.name?.trim()) e.name = 'nameRequired';
  if (!d.email?.trim()) e.email = 'emailRequired';
  else if (!EMAIL_RE.test(d.email.trim()) || d.email.length > 200) e.email = 'emailInvalid';
  if (!d.projectType || !(PROJECT_TYPES as readonly string[]).includes(d.projectType)) e.projectType = 'projectTypeRequired';
  if (!d.budget || !(BUDGETS as readonly string[]).includes(d.budget)) e.budget = 'budgetRequired';
  if (!d.timeline || !(TIMELINES as readonly string[]).includes(d.timeline)) e.timeline = 'timelineRequired';
  if (!d.message || d.message.trim().length < 20) e.message = 'messageShort';
  return e;
}
