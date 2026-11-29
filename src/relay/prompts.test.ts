import { describe, expect, it } from 'vitest';
import { answerLanguage, buildPrompt } from './prompts';

// Protects: the answer language is named only when the text makes it obvious, so a masked
// English text is not answered in another language and a French or German text is never
// forced into English.
// Fails when: the guess becomes eager (names a language for text it cannot tell apart) or
// stops recognising plain English, Chinese, Japanese or Korean.
// Does not show: that the cloud model obeys the instruction; that was checked by hand.
describe('answerLanguage', () => {
  it('names English for masked English text', () => {
    expect(answerLanguage('Please review: [PERSON_1] ([EMAIL_1], [PHONE_1]) will be paid $48,000.')).toBe('English');
    expect(answerLanguage('hey [PERSON_1], pls send the signed offer to [EMAIL_1] asap thx')).toBe('English');
  });

  it('names Chinese, Japanese and Korean by script', () => {
    expect(answerLanguage('請 [PERSON_1] 明天回電給 [PHONE_1]，討論合約內容。')).toMatch(/^Chinese/);
    expect(answerLanguage('[PERSON_1] さんに明日電話してください。')).toBe('Japanese');
    expect(answerLanguage('[PERSON_1] 님에게 내일 전화해 주세요.')).toBe('Korean');
  });

  it.each([
    ['French', 'Merci de demander à [PERSON_1] de rappeler le client avant la fin de la semaine.'],
    ['German', 'Bitte [PERSON_1] morgen anrufen und den Vertrag mit dem Kunden besprechen.'],
    ['Dutch', 'Dit is een bericht voor [PERSON_1] over het contract of de offerte.'],
    ['Portuguese', 'Por favor, peça para [PERSON_1] ligar para o cliente sobre o contrato.'],
    ['placeholders only', '[PERSON_1] [PHONE_1]'],
  ])('stays undecided for %s', (_, text) => expect(answerLanguage(text)).toBeNull());

  it('placeholder names do not count as English words', () => {
    expect(answerLanguage('Gracias, [PERSON_1] llamará mañana a [ORG_1].')).not.toBe('English');
  });
});

describe('buildPrompt', () => {
  it('adds the answer language to preset tasks but not to translation or custom tasks', () => {
    const body = 'Please ask [PERSON_1] to send the signed offer and the invoice.';
    expect(buildPrompt('analyze', body)).toContain('Write the answer in English.');
    expect(buildPrompt('translate', body, 'ja')).not.toContain('Write the answer in');
    expect(buildPrompt('custom', body)).toBe(body);
  });

  it('keeps the generic instruction when the language is unclear', () => {
    expect(buildPrompt('summarize', 'Bitte [PERSON_1] morgen anrufen.')).not.toContain('Write the answer in');
  });
});
