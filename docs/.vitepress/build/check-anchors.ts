import fs from 'node:fs/promises'
import path from 'node:path'
import { slugify } from '@mdit-vue/shared'
import consola from 'consola'
import { glob } from 'tinyglobby'

const docsRoot = path.resolve(import.meta.dirname, '../..')
const repoRoot = path.dirname(docsRoot)
const files = await glob('*/**/*.md', {
  cwd: docsRoot,
  absolute: true,
  ignore: ['node_modules/**'],
})

const fenceRE = /^ {0,3}(`{3,}|~{3,})/
const closingFenceRE = /^ {0,3}(`{3,}|~{3,})\s*$/
const headingRE = /^#{1,6}\s+(.*?)\s*$/
const explicitRE = /\{#([^}\s]+)\}\s*$/
const inlineCodeRE = /`+[^`]*?`+/g
const linkRE =
  /\]\(\s*(<[^>]*#[^>]*>|[^\s)]*#[^\s)]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g

interface DocHeadings {
  explicit: Set<string>
  lines: Map<string, { line: number; text: string }>
}

const headingsByFile = new Map<string, DocHeadings>()
const links: { file: string; href: string }[] = []

for (const file of files) {
  const lines = (await fs.readFile(file, 'utf8')).split(/\r?\n/)
  const headings: DocHeadings = { explicit: new Set(), lines: new Map() }
  headingsByFile.set(path.resolve(file), headings)
  let fence: string | null = null

  for (const [index, line] of lines.entries()) {
    const fenceMatch = line.match(fenceRE)
    if (fence) {
      const closing = line.match(closingFenceRE)
      if (
        closing &&
        closing[1][0] === fence[0] &&
        closing[1].length >= fence.length
      ) {
        fence = null
      }
      continue
    }
    if (fenceMatch) {
      fence = fenceMatch[1]
      continue
    }

    const heading = line.match(headingRE)
    if (heading) {
      const explicit = heading[1].match(explicitRE)
      if (explicit) {
        headings.explicit.add(explicit[1])
      } else {
        const base = slugify(
          heading[1]
            .replace(/\^\([^)]*\)/g, '')
            .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/[`*_~]/g, '')
        )
        let slug = base
        for (let i = 1; headings.lines.has(slug); i++) slug = `${base}-${i}`
        headings.lines.set(slug, { line: index + 1, text: line.trim() })
      }
    }

    for (const match of line.replace(inlineCodeRE, '').matchAll(linkRE)) {
      links.push({ file, href: match[1].replace(/^<(.*)>$/, '$1') })
    }
  }
}

const failures = new Map<
  string,
  { file: string; target?: { line: number; text: string }; anchor: string }
>()

for (const { file, href } of links) {
  const [rawPath, anchor] = href.split('#')
  if (!anchor || (rawPath && /^[a-z]+:|\/\//i.test(rawPath))) continue

  let targetFile = path.resolve(file)
  if (rawPath) {
    targetFile = path.resolve(
      path.dirname(file),
      rawPath.replace(/\.html$/, '')
    )
    if (!path.extname(targetFile)) targetFile += '.md'
  }

  const target = headingsByFile.get(targetFile)
  if (target?.explicit.has(anchor)) continue

  const targetName = path
    .relative(repoRoot, targetFile)
    .split(path.sep)
    .join('/')
  failures.set(`${targetName}#${anchor}`, {
    file: targetName,
    target: target?.lines.get(anchor),
    anchor,
  })
}

if (failures.size === 0) {
  consola.success('All anchor links point to explicitly anchored headings.')
  process.exit(0)
}

for (const { file, target, anchor } of failures.values()) {
  if (!target) {
    consola.error(`${file}\n  add \`{#${anchor}}\` to the target heading`)
    continue
  }
  consola.error(
    [
      `${file}:${target.line}`,
      `    - ${target.text}`,
      `    + ${target.text}{#${anchor}}`,
    ].join('\n')
  )
}

process.exit(1)
