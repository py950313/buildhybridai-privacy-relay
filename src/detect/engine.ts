// Orchestrates the detection layers: regex on the whole text, model layers chunk by chunk, then
// program-side location, merge and entity grouping. Model layers never supply offsets.
import { chunkText } from './chunk';
import { buildEntities } from './entities';
import { locate } from './locate';
import { mergeSpans } from './merge';
import { detectRegex } from './regex';
import type { DetectionLayer, DetectionResult, EntityType, RawItem, Span, Unlocated } from './types';

export type DetectOptions = {
  layers?: DetectionLayer[];
  chunkTokens?: number;
  overlapTokens?: number;
  /** Spans the user marked by hand on the confirmation screen. */
  manual?: Span[];
};

// Short identifiers: a model answer of this type that runs to a whole clause is not a detail.
const SHORT_TYPES = new Set<EntityType>(['PERSON', 'EMAIL', 'PHONE', 'ID_NUMBER', 'CARD', 'ACCOUNT', 'DATE_OF_BIRTH']);

/**
 * A model sometimes returns the whole sentence instead of the detail inside it. Merging would
 * then mask the sentence as one placeholder and leave the cloud nothing to work on. Such an
 * item is dropped; the details inside it are still caught by the regex layer and by the other
 * items the models return.
 */
function isSentence(item: RawItem, regexHitsInside: number): boolean {
  if (regexHitsInside >= 2) return true;
  return SHORT_TYPES.has(item.type) && item.text.trim().split(/\s+/).length > 6;
}

export async function detect(text: string, opts: DetectOptions = {}): Promise<DetectionResult> {
  const { layers = [], chunkTokens = 1500, overlapTokens = 200, manual = [] } = opts;
  const found = detectRegex(text);
  const spans: Span[] = [...found, ...manual];
  const unlocated: Unlocated[] = [];
  const warnings: string[] = [];
  const chunks = layers.length ? chunkText(text, chunkTokens, overlapTokens) : [];

  for (const layer of layers) {
    for (const chunk of chunks) {
      let items;
      try {
        items = await layer.detect(chunk.text);
      } catch (e) {
        warnings.push(`${layer.source} failed on chunk ${chunk.index}: ${e instanceof Error ? e.message : String(e)}`);
        continue;
      }
      for (const item of items) {
        const hits = locate(chunk.text, item.text);
        if (!hits.length) {
          const dup = unlocated.some((u) => u.text === item.text && u.source === layer.source);
          if (!dup && item.text.trim()) unlocated.push({ ...item, source: layer.source, chunkIndex: chunk.index });
          continue;
        }
        for (const [s, e] of hits) {
          const start = chunk.start + s;
          const end = chunk.start + e;
          if (isSentence(item, found.filter((r) => r.start >= start && r.end <= end).length)) continue;
          spans.push({ start, end, text: text.slice(start, end), type: item.type, source: layer.source, reason: item.reason });
        }
      }
    }
  }

  const merged = mergeSpans(text, spans);
  const { mentions, entities } = buildEntities(merged);
  return { text, mentions, entities, unlocated, warnings };
}
