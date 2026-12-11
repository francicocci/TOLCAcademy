import { renderRichText } from '../utils/mathRender.js';

/** Renders legacy `$…$` / `$$…$$` rich text (KaTeX when available, built-in fallback otherwise). */
export default function MathText({ children, as: Tag = 'span', className, style }) {
  const html = renderRichText(children ?? '');
  return <Tag className={className} style={style} dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />;
}
