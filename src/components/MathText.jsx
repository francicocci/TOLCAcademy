import 'katex/dist/katex.min.css';
import { renderRichText } from '../utils/mathRender.js';

/** Flatten React children to plain text (strings/numbers only) so an
 *  accidental array of elements can never stringify to "[object Object]". */
function flattenText(c) {
  if (c == null || typeof c === 'boolean') return '';
  if (Array.isArray(c)) return c.map(flattenText).join('');
  if (typeof c === 'object') return '';
  return String(c);
}

/** Renders legacy `$…$` / `$$…$$` rich text (KaTeX when available, built-in fallback otherwise). */
export default function MathText({ children, as: Tag = 'span', className, style, title }) {
  const html = renderRichText(flattenText(children));
  return <Tag className={className} style={style} title={title} dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
}
