import type { InlineNode, PresmiumDocument, RichTextNode, TableNode } from '@lincyaw/kernel'

export type Selection = 'heading' | 'node' | 'block' | 'rows'
const escapes: Record<string, string> = {
  '\\': '\\textbackslash{}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}',
  '<': '\\textless{}', '>': '\\textgreater{}',
}
function escape(text: string) {
  return text.replace(/[\\~^<>%$#&_{}]/g, char => escapes[char] ?? '\\' + char)
}

const styles = { bold: 'textbf', italic: 'emph', underline: 'underline', code: 'texttt' }
const headings = ['section', 'subsection', 'subsubsection', 'paragraph', 'subparagraph', 'subparagraph']

/** Resolve ranges in reading order, independently of how the editor grouped paragraphs into text blocks. */
export function texFragment(doc: PresmiumDocument, kind: Selection, id: string, references: Map<string, string>): string {
  function inline(nodes: InlineNode[]): string {
    return nodes.map(n => {
      switch (n.type) {
        case 'text': {
          let value = escape(n.text)
          for (const mark of n.marks ?? []) {
            if (mark.type in styles) value = '\\' + styles[mark.type as keyof typeof styles] + '{' + value + '}'
          }
          return value
        }
        case 'link': return '\\href{' + n.href.replace(/[%#{}\\]/g, '\\$&') + '}{' + inline(n.children) + '}'
        case 'math': return '$' + n.value + '$'
        case 'break': return '\n'
        case 'extension': return escape(n.fallback)
        case 'reference': {
          const key = n.target.block ?? n.target.section
          const label = n.target.document === doc.id && key && references.get(key)
          return label ? '\\autoref{' + label + '}' : escape(n.label ?? n.fallback)
        }
      }
    }).join('')
  }

  function table(node: TableNode, rowsOnly = false) {
    const width = node.children[0]?.children.length
    if (!width) throw new Error(node.id)
    const header = node.headerRows ?? 0
    const rows = node.children.map((row, index) => {
      if (row.children.length !== width || row.children.some(c => (c.colspan ?? 1) > 1 || (c.rowspan ?? 1) > 1)) throw new Error(row.id)
      const cells = row.children.map(c => inline(c.children)).join(' & ')
      // The enclosing tabular supplies the final row break immediately before its bottom rule.
      if (rowsOnly && index === node.children.length - 1) return cells
      return cells + ' \\\\' + (!rowsOnly && index + 1 === header ? '\n\\hline' : '')
    })
    if (rowsOnly) return rows.slice(header).join('\n')
    return ['\\begin{tabular}{' + 'l'.repeat(width) + '}', ...rows, '\\end{tabular}'].join('\n')
  }

  function rich(nodes: RichTextNode[]): string {
    return nodes.map(n => {
      switch (n.type) {
        case 'paragraph': return inline(n.children).replace(/[ \t]+$/gm, '')
        case 'heading': return '\\' + headings[n.level - 1] + '{' + inline(n.children) + '}'
        case 'list': {
          const env = n.ordered ? 'enumerate' : 'itemize'
          return ['\\begin{' + env + '}', ...n.children.map(item => '\\item ' + rich(item.children)), '\\end{' + env + '}'].join('\n')
        }
        case 'blockquote': return '\\begin{quote}\n' + rich(n.children) + '\n\\end{quote}'
        case 'math': return '\\[' + n.value + '\\]'
        case 'code': return '\\begin{verbatim}\n' + n.value + '\n\\end{verbatim}'
        case 'table': return table(n)
        case 'extension': return rich(n.fallback)
      }
    }).join('\n\n')
  }

  if (kind === 'block') {
    const block = doc.blocks[id]
    if (block?.type === 'text') return rich(block.content)
    throw new Error(id)
  }
  // Keep groups scoped to their parent. A heading must not pull in the next page or a sibling tab.
  const groups = doc.sectionOrder.map(key => doc.sections[key]!.children)
  for (const ids of groups) {
    const nodes: RichTextNode[] = []
    for (const key of ids) {
      const block = doc.blocks[key]!
      if (block.type === 'text') nodes.push(...block.content)
      if (block.type === 'container') {
        if (block.layout === 'stack') groups.push(block.children)
        else for (const child of block.children) groups.push([child])
      }
    }
    const at = nodes.findIndex(node => node.id === id)
    const node = nodes[at]
    if (!node) continue
    if (kind === 'node') return rich([node])
    if (kind === 'rows' && node.type === 'table') return table(node, true)
    if (kind === 'heading' && node.type === 'heading') {
      const rest = nodes.slice(at + 1)
      const end = rest.findIndex(n => n.type === 'heading' && n.level <= node.level)
      return rich(end < 0 ? rest : rest.slice(0, end))
    }
  }
  throw new Error(id)
}
