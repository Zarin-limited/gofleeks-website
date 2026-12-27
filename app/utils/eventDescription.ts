/** An event's description as typed in admin, split into paragraphs and rows of label and value. */
export type DescriptionBlock = { text: string } | { rows: { label: string, value: string }[] }

// A short label, a colon and a space: "Stage 1: Registration". Links and times such as 10:30 don't match.
const ROW = /^([\p{L}\d][^:]{0,23}):\s+(\S.*)$/u

export function descriptionBlocks(description: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = []
  for (const part of description.split(/\r?\n\s*\r?\n/)) {
    let last: DescriptionBlock | null = null
    for (const line of part.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
      const row = ROW.exec(line)
      if (row) {
        const item = { label: row[1]!, value: row[2]! }
        if (last && 'rows' in last) last.rows.push(item)
        else blocks.push(last = { rows: [item] })
      }
      else if (last && 'text' in last) last.text += `\n${line}`
      else blocks.push(last = { text: line })
    }
  }
  return blocks
}
