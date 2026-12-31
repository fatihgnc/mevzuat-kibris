import type { ComponentProps } from 'react';
import type { ExtraProps } from 'react-markdown';

/**
 * A table inside a record's text, in a box that scrolls sideways on its own.
 *
 * Gazette fee schedules run to eleven columns (A.E. 1256, issue 2026/251), which
 * no phone can hold. Without the box the table pushed the whole page wider than
 * the screen, dragging the header and the search field along with it.
 *
 * The top margin sits on the box, not the table: a scroll container keeps its
 * children's margins inside, where they would add to the previous element's
 * bottom margin instead of collapsing with it.
 *
 * `data-scroll-x` is how the in-text search finds the box to bring a match in a
 * hidden column into view.
 *
 * `node` is react-markdown's syntax tree entry, not a DOM attribute.
 */
export function BodyTable({ node: _node, ...props }: ComponentProps<'table'> & ExtraProps) {
  return (
    <div data-scroll-x="" className="mt-[18px] overflow-x-auto">
      <table {...props} />
    </div>
  );
}
