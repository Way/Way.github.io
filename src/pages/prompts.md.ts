import type { APIRoute } from 'astro';
import { PROMPT_CATEGORIES, PROMPT_CATEGORY_IDS } from '../consts';
import { getPublishedPrompts, promptText } from '../lib/prompts';

export const GET: APIRoute = async ({ site }) => {
  const prompts = await getPublishedPrompts();
  const base = new URL('/prompts/', site);
  const sections = PROMPT_CATEGORY_IDS.flatMap((id) => {
    const inCategory = prompts.filter((p) => p.data.category === id);
    if (!inCategory.length) return [];
    const entries = inCategory.map((p) => {
      const source = p.data.source
        ? `\nQuelle: ${p.data.source.url ? `[${p.data.source.name}](${p.data.source.url})` : p.data.source.name}\n`
        : '';
      const note = p.data.note ? `\n${p.data.note}\n` : '';
      return `### ${p.data.title}\n${note}\n\`\`\`text\n${promptText(p)}\n\`\`\`\n${source}\nLink: ${base}#${p.id}\n`;
    });
    return [`## ${PROMPT_CATEGORIES[id].label}\n\n${PROMPT_CATEGORIES[id].description}\n\n${entries.join('\n')}`];
  });
  const body = `# Prompts von Alex Vey\n\nPrompts aus dem Arbeitsalltag mit Agenten. Quelle: ${base}\n\n${sections.join('\n')}`;
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
