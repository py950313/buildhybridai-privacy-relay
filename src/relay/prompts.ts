import { OUT_LANGS, type OutLang, type Task } from './router';

const LANG_NAME = Object.fromEntries(OUT_LANGS.map(([id, , name]) => [id, name])) as Record<OutLang, string>;

const TASK_TEXT: Record<Exclude<Task, 'custom'>, (t?: OutLang) => string> = {
  rewrite: () => 'Rewrite the text below so it is clear and professional. Keep its language and meaning.',
  shorten: () => 'Shorten the text below to about half its length. Keep its language and the key facts.',
  translate: (t) => `Translate the text below into ${LANG_NAME[t ?? 'en']}.`,
  summarize: () => 'Summarize the text below in a few bullet points, in the same language as the text.',
  analyze: () => 'Read the text below and answer helpfully: explain the key points, risks and suggested next steps. Answer in the same language as the text.',
};

export const PLACEHOLDER_RULE =
  'The text contains placeholders such as [PERSON_1] or [EMAIL_2] that stand for hidden private details. ' +
  'Copy every placeholder you use exactly as written, including the square brackets and capital letters. ' +
  'Do not translate, rename, renumber or fill in placeholders, and do not ask what they contain. ' +
  'Never invent new placeholders: names and other details written out in plain text stay exactly as written.';

/** System instruction for the cloud chat (masked text only). */
export const CLOUD_SYSTEM = `You are a helpful assistant. ${PLACEHOLDER_RULE}`;

export function taskInstruction(task: Exclude<Task, 'custom'>, target?: OutLang): string {
  return TASK_TEXT[task](target);
}

/**
 * The text that is sent. For preset tasks the instruction is ours (no user data); for a custom
 * task the user's instruction is part of the detected-and-masked input.
 */
export function buildPrompt(task: Task, body: string, target?: OutLang, analyzeInstruction?: string): string {
  if (task === 'custom') return body;
  const instruction = task === 'analyze' && analyzeInstruction ? analyzeInstruction : taskInstruction(task, target);
  const lang = task === 'translate' ? null : answerLanguage(body);
  return `${instruction}${lang ? ` Write the answer in ${lang}.` : ''}\n\n---\n${body}`;
}

/**
 * Names the answer language when the text makes it obvious. Masked text is full of placeholders,
 * and "same language as the text" alone sometimes got an answer in another language. Returns
 * null when unsure, so languages this cannot tell apart keep the generic instruction.
 */
export function answerLanguage(text: string): string | null {
  const plain = text.replace(/\[[A-Z_]+_\d+\]/g, ' ');
  const count = (re: RegExp) => plain.match(re)?.length ?? 0;
  const kana = count(/[぀-ヿ]/g);
  const han = count(/[一-鿿]/g);
  const hangul = count(/[가-힯]/g);
  const latin = count(/[A-Za-z]/g);
  if (kana > 0 && kana >= han * 0.1) return 'Japanese';
  if (hangul > latin / 4 && hangul > han) return 'Korean';
  if (han > latin / 4) return 'Chinese, in the same script (Traditional or Simplified) as the text';
  if (/[ñ¿¡]/.test(plain)) return 'Spanish';
  // English only on clear evidence: other Latin-script languages must fall through to null.
  const words = (list: string) => new Set(
    plain.toLowerCase().match(new RegExp(`(?<![a-z\\u00c0-\\u024f])(?:${list})(?![a-z\\u00c0-\\u024f])`, 'g')) ?? [],
  ).size;
  // Distinct words: one that other languages do not share plus any second one, or three weaker ones.
  const strong = words('the|and|with|that|this|you|your|are');
  const weak = words('is|of|for|will|be|please|to|from|have');
  if (count(/[À-ɏ]/g) === 0 && ((strong >= 1 && strong + weak >= 2) || weak >= 3)) return 'English';
  return null;
}

/** Custom tasks: the user's instruction and the content are detected and masked together. */
export const joinCustom = (instruction: string, content: string) =>
  content.trim() ? `${instruction.trim()}\n\n---\n${content}` : instruction.trim();
