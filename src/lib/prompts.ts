import { type CollectionEntry, getCollection } from 'astro:content';
import { PROMPT_CATEGORIES, PROMPT_CATEGORY_IDS, type PromptCategoryId } from '../consts';

export type Prompt = CollectionEntry<'prompts'>;

export async function getPublishedPrompts(): Promise<Prompt[]> {
  return (await getCollection('prompts'))
    .filter((p) => !p.data.draft)
    .sort(
      (a, b) =>
        PROMPT_CATEGORY_IDS.indexOf(a.data.category) - PROMPT_CATEGORY_IDS.indexOf(b.data.category) ||
        b.data.added.valueOf() - a.data.added.valueOf(),
    );
}

export function promptText(prompt: Prompt): string {
  return (prompt.body ?? '').trim();
}

export function categoryLabel(id: PromptCategoryId): string {
  return PROMPT_CATEGORIES[id].label;
}
