import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MissingBodyMessage } from './missing-body-message';

const render = (recentAtRender: boolean) =>
  renderToStaticMarkup(createElement(MissingBodyMessage, { publishedAt: '2020-01-01', recentAtRender }));

describe('MissingBodyMessage', () => {
  it('promises the text within the day for a new issue', () => {
    const html = render(true);
    expect(html).toContain('Kararın metni hazırlanıyor');
    expect(html).toContain('gün içinde');
  });

  it('gives an archive record no date', () => {
    const html = render(false);
    expect(html).toContain('Bu kararın metni henüz sitede yok');
    expect(html).not.toContain('gün içinde');
  });
});
