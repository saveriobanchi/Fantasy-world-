/**
 * Markdown → HTML for codex entries.
 *
 * Extensions on top of CommonMark:
 *   [[slug]] / [[slug|label]]   cross-reference to another entry (validated)
 *   ::: witness                 omniscient marginalia
 *   ::: account Attribution     an in-world source, quoted
 *   ::: chant                   an incantation (rendered in brush type)
 *   ## Heading                  becomes a table-of-contents item
 */
import MarkdownIt from 'markdown-it';
import container from 'markdown-it-container';
import type { TocItem } from '../../src/lib/codex-types';

export interface RefTarget {
  collection: string;
  title: string;
}

export interface RenderResult {
  html: string;
  text: string;
  toc: TocItem[];
  links: string[];
  missing: string[];
}

/** letters with an illuminated initial in public/initials */
const INITIALS = new Set('abcdefghiklmnopqrstvwyz'.split(''));

const WIKI = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function headingId(text: string, used: Set<string>): string {
  let id = 'h-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let n = 2;
  const baseId = id;
  while (used.has(id)) id = `${baseId}-${n++}`;
  used.add(id);
  return id;
}

export function createRenderer(resolve: (slug: string) => RefTarget | undefined) {
  const md = new MarkdownIt({ html: false, linkify: false, typographer: true });

  md.use(container, 'witness', {
    render(tokens: any[], idx: number) {
      return tokens[idx].nesting === 1
        ? '<aside class="witness" aria-label="Marginalia of the Witness"><span class="witness__sign" aria-hidden="true"></span><div class="witness__body">\n'
        : '</div></aside>\n';
    },
  });

  md.use(container, 'account', {
    validate: (params: string) => /^account(\s|$)/.test(params.trim()),
    render(tokens: any[], idx: number) {
      const m = tokens[idx].info.trim().match(/^account\s*(.*)$/);
      if (tokens[idx].nesting === 1) {
        tokens[idx].meta = m?.[1] ?? '';
        return '<figure class="account"><blockquote>\n';
      }
      // find matching opener to get attribution
      let depth = 0;
      for (let i = idx - 1; i >= 0; i--) {
        const t = tokens[i];
        if (t.type === 'container_account_close') depth++;
        if (t.type === 'container_account_open') {
          if (depth === 0) {
            const by = (t.info.trim().match(/^account\s*(.*)$/)?.[1] ?? '').trim();
            return `</blockquote>${by ? `<figcaption>${md.renderInline(by)}</figcaption>` : ''}</figure>\n`;
          }
          depth--;
        }
      }
      return '</blockquote></figure>\n';
    },
  });

  md.use(container, 'chant', {
    render(tokens: any[], idx: number) {
      return tokens[idx].nesting === 1 ? '<div class="chant">\n' : '</div>\n';
    },
  });

  return function render(source: string): RenderResult {
    const links: string[] = [];
    const missing: string[] = [];

    // Wiki links → placeholder HTML-safe markdown links. markdown-it escapes,
    // so we emit a token we can recognise and swap after rendering.
    const replaced = source.replace(WIKI, (_all, slug: string, label?: string) => {
      const target = resolve(slug);
      if (!target) {
        missing.push(slug);
        return label ?? slug;
      }
      links.push(slug);
      const text = (label ?? target.title).replace(/[[\]]/g, '');
      return `[${text}](#${target.collection}--${slug})`;
    });

    const env = {};
    const tokens = md.parse(replaced, env);

    // Collect H2s for the table of contents and give them ids.
    const toc: TocItem[] = [];
    const used = new Set<string>();
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type === 'heading_open' && t.tag === 'h2') {
        const inline = tokens[i + 1];
        const text = inline.children?.map((c) => c.content).join('') ?? inline.content;
        const id = headingId(text, used);
        t.attrSet('id', id);
        toc.push({ id, text });
      }
      if (t.type === 'heading_open' && t.tag === 'h3') {
        const inline = tokens[i + 1];
        const text = inline.children?.map((c) => c.content).join('') ?? inline.content;
        t.attrSet('id', headingId(text, used));
      }
    }

    // Illuminated initial: wrap the first letter of the first paragraph. The letter
    // stays in the text (readable, selectable); CSS paints the initial over it.
    const firstP = tokens.findIndex((t) => t.type === 'paragraph_open' && t.level === 0);
    if (firstP >= 0) {
      const inline = tokens[firstP + 1];
      // look through opening tags (a paragraph may start with a [[link]] or *italics*)
      const kids = inline?.children ?? [];
      let k = 0;
      while (k < kids.length && /^(link_open|em_open|strong_open)$/.test(kids[k].type)) k++;
      const first = kids[k];
      const m = first && first.type === 'text' ? first.content.match(/^([A-Za-z])/) : null;
      if (first && m) {
        const letter = m[1];
        const l = letter.toLowerCase();
        const has = INITIALS.has(l);
        const open = new (first.constructor as any)('html_inline', '', 0);
        open.content = has
          ? `<span class="dropcap" style="--initial:url(initials/${l}.svg)">${letter}</span>`
          : `<span class="dropcap dropcap--plain">${letter}</span>`;
        first.content = first.content.slice(1);
        // the initial sits before any link or emphasis, so it is never underlined or slanted
        inline.children!.unshift(open);
      }
    }

    // Mark internal links so the app can style/route them.
    for (const t of tokens) {
      if (t.type !== 'inline' || !t.children) continue;
      for (const c of t.children) {
        if (c.type === 'link_open') {
          const href = c.attrGet('href') ?? '';
          if (href.startsWith('#') && href.includes('--')) {
            c.attrSet('class', 'xref');
            c.attrSet('data-ref', href.split('--')[1]);
          } else if (/^https?:/.test(href)) {
            c.attrSet('target', '_blank');
            c.attrSet('rel', 'noopener');
          }
        }
      }
    }

    const html = md.renderer.render(tokens, md.options, env);
    const text = html
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return { html, text, toc, links, missing };
  };
}

export { escapeHtml };
