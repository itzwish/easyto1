import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'
import { PRERENDER_ROUTES, getRouteMeta } from '../src/seo/routes.js'

const projectRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const distDir = path.join(projectRoot, 'dist')

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function replaceOrThrow(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`prerender: could not locate ${label} in dist/index.html`)
  }
  return html.replace(pattern, replacement)
}

function buildDocument(template, meta, bodyHtml) {
  let doc = template

  doc = replaceOrThrow(doc, /<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(meta.title)}</title>`, '<title>')
  doc = replaceOrThrow(doc, /<link rel="canonical" href="[^"]*"\s*>/, `<link rel="canonical" href="${escapeAttr(meta.canonical)}">`, 'canonical link')
  doc = replaceOrThrow(doc, /<meta property="og:url" content="[^"]*"\s*>/, `<meta property="og:url" content="${escapeAttr(meta.canonical)}">`, 'og:url')
  doc = replaceOrThrow(doc, /<meta property="og:title" content="[^"]*"\s*>/, `<meta property="og:title" content="${escapeAttr(meta.title)}">`, 'og:title')
  doc = replaceOrThrow(doc, /<meta property="og:description"[\s\S]*?>/, `<meta property="og:description" content="${escapeAttr(meta.description)}">`, 'og:description')
  doc = replaceOrThrow(doc, /<meta name="twitter:title" content="[^"]*"\s*>/, `<meta name="twitter:title" content="${escapeAttr(meta.title)}">`, 'twitter:title')
  doc = replaceOrThrow(doc, /<meta name="twitter:description"[\s\S]*?>/, `<meta name="twitter:description" content="${escapeAttr(meta.description)}">`, 'twitter:description')
  doc = replaceOrThrow(doc, /<meta name="description"[\s\S]*?>/, `<meta name="description" content="${escapeAttr(meta.description)}">`, 'meta description')
  doc = replaceOrThrow(doc, /<div id="root"><\/div>/, `<div id="root">${bodyHtml}</div>`, 'root element')

  return doc
}

function outputPathFor(route) {
  if (route === '/') return path.join(distDir, 'index.html')
  return path.join(distDir, route.slice(1), 'index.html')
}

const template = await readFile(path.join(distDir, 'index.html'), 'utf8')

const vite = await createServer({
  root: projectRoot,
  appType: 'custom',
  logLevel: 'warn',
  server: { middlewareMode: true },
  ssr: { noExternal: ['styled-components'] }
})

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')

  for (const route of PRERENDER_ROUTES) {
    globalThis.__EASYTO_ROUTE__ = route
    const bodyHtml = renderToString(createElement(App))
    const meta = getRouteMeta(route)
    const doc = buildDocument(template, meta, bodyHtml)
    const outFile = outputPathFor(route)
    await mkdir(path.dirname(outFile), { recursive: true })
    await writeFile(outFile, doc, 'utf8')

    const words = bodyHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
    console.log(`  prerendered ${route} -> ${path.relative(projectRoot, outFile)} (${words} words)`)
  }
} finally {
  globalThis.__EASYTO_ROUTE__ = undefined
  await vite.close()
}

console.log('prerender: done')
