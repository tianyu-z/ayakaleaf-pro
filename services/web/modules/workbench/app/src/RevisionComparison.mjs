import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tool } from 'ai'
import { z } from 'zod'

const bundledRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  'skills/revision-comparison'
)
const root = existsSync('/opt/ayakaleaf/skills/revision-comparison/SKILL.md')
  ? '/opt/ayakaleaf/skills/revision-comparison'
  : bundledRoot

const resources = [
  'SKILL.md',
  'references/academic-style.md',
  'references/rendering.md',
  'assets/annotations.tex',
  'assets/comparison-style.tex',
]

export const REVISION_COMPARISON_PROMPT = `
Revision Comparison is installed. Use it when the user requests revision comparison,
before/after review, semantic change review, or a bounded polish with comparison.
The command /revision-comparison (or $revision-comparison) invokes this workflow.
For these tasks, the following complete skill instructions govern the report:

${readFileSync(`${root}/SKILL.md`, 'utf8')}

Integration with this editor:
- revision_comparison_resource reads the bundled references and TeX assets.
- Read both project files with get_file/get_lines; preserve their exact contents.
- revision_comparison_identity computes SHA-256 for exact source strings. Record
  that these are UTF-8 editor-text identities, not original upload byte identities.
- Deliver the complete contextual comparison in chat; the normal brevity preference
  does not truncate this report. Use the user's language for the explanations.
- To save a report or source snapshots, use new_file followed by propose_edit;
  let the user apply each proposed file content. Never overwrite either input.
- The chat tools cannot run shell commands or the bundled Python PDF helper.
  Do not claim to have used those. To export PDF, supply a standalone TeX report
  and the bundled assets through file proposals. Only use choose_compiler and
  run_compile for the comparison when the user explicitly wants to compile it as
  the project's main document. Otherwise provide Markdown and editable TeX and
  explain that a separate comparison project is needed for PDF compilation.
- Never claim snapshots were saved, hashes rechecked, or PDF pages inspected
  unless the corresponding tool results confirm it.
`

export const REVISION_COMPARISON_TOOLS = {
  revision_comparison_resource: tool({
    description:
      'Read the installed Revision Comparison guide, academic style, rendering guide, or exact TeX theme assets.',
    inputSchema: z.object({ path: z.enum(resources) }),
    execute: async ({ path }) => ({
      path,
      content: readFileSync(`${root}/${path}`, 'utf8'),
    }),
  }),
  revision_comparison_identity: tool({
    description:
      'Compute the SHA-256 identity of exact UTF-8 source text read from the editor. Pass full unmodified text, not line-number prefixes.',
    inputSchema: z.object({ path: z.string().min(1), text: z.string() }),
    execute: async ({ path, text }) => ({
      path,
      encoding: 'UTF-8 editor text',
      bytes: Buffer.byteLength(text, 'utf8'),
      sha256: createHash('sha256').update(text, 'utf8').digest('hex'),
    }),
  }),
}
