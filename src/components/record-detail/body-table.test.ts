import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { describe, expect, it } from 'vitest';

import { BodyTable } from './body-table';

/** The same plugin chain BodyMarkdown uses. */
function render(markdown: string): string {
  return renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeRaw, rehypeSanitize],
        components: { table: BodyTable },
      },
      markdown,
    ),
  );
}

const SCROLL_BOX_WITH_TABLE = /<div data-scroll-x="" class="[^"]*\boverflow-x-auto\b[^"]*"><table/g;

describe('BodyTable', () => {
  it('puts a markdown table in a box that scrolls sideways', () => {
    const html = render('| No | Amount |\n|---|---|\n| 1. | 1,565 |');
    expect(html.match(SCROLL_BOX_WITH_TABLE)).toHaveLength(1);
    expect(html).toContain('<td>1,565</td>');
  });

  it('does the same for the raw HTML tables OCR produces', () => {
    const html = render('<table><tr><td>30,325</td></tr></table>');
    expect(html.match(SCROLL_BOX_WITH_TABLE)).toHaveLength(1);
    expect(html).toContain('30,325');
  });

  it('gives every table its own box', () => {
    const table = '| a | b |\n|---|---|\n| 1 | 2 |';
    expect(render(`${table}\n\ntext\n\n${table}`).match(SCROLL_BOX_WITH_TABLE)).toHaveLength(2);
  });

  it('keeps table attributes and cell spans, and leaks no syntax tree', () => {
    const html = render('<table align="center"><tr><td colspan="2">x</td></tr></table>');
    expect(html).toContain('<table align="center">');
    expect(html).toContain('colSpan="2"');
    expect(html).not.toContain('node=');
  });

  it('adds no box to a text without tables', () => {
    expect(render('Sayı : 1256')).toBe('<p>Sayı : 1256</p>');
  });
});
