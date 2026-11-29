import { describe, expect, it } from 'vitest';
import { LOCALES, pickUiLang, translate, UI_LANGS, ZH } from './i18n';

// Protects: every UI language covers every string, so no screen shows a mix of two languages.
// Fails when: a string is added to one language only, or a translation drops a {variable}.
// Does not show: that the translations read well; that needs a native reader.
describe('ui languages', () => {
  const keys = Object.keys(ZH).sort();

  it('have the same keys in every language', () => {
    for (const [lang, table] of Object.entries(LOCALES)) {
      expect(Object.keys(table).sort(), lang).toEqual(keys);
    }
  });

  it('keep every {variable} of the English string', () => {
    for (const [lang, table] of Object.entries(LOCALES)) {
      for (const key of keys) {
        for (const v of key.match(/\{\w+\}/g) ?? []) expect(table[key], `${lang}: ${key}`).toContain(v);
      }
    }
  });

  it('list a menu entry for English and for each translated language', () => {
    expect(UI_LANGS.map(([id]) => id).sort()).toEqual(['en', ...Object.keys(LOCALES)].sort());
  });

  it('fill in variables and fall back to English for an unknown string', () => {
    expect(translate('ja', 'downloading {p}%', { p: 40 })).toBe('ダウンロード中 40%');
    expect(translate('de', 'not a known string')).toBe('not a known string');
  });

  it('pick the stored language first, then the browser, then English', () => {
    expect(pickUiLang('ko', ['fr-FR'])).toBe('ko');
    expect(pickUiLang(null, ['zh-TW', 'en'])).toBe('zh');
    expect(pickUiLang(null, ['pt-BR', 'es-419'])).toBe('es');
    expect(pickUiLang('xx', ['nl'])).toBe('en');
  });
});
