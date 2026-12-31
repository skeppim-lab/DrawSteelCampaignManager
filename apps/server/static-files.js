/** Maps URL paths to files of the build output. Nothing outside that folder can be served. */
import fs from 'node:fs/promises'
import path from 'node:path'

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
}

/** Client-side routes of the Monster Manual (see apps/monster-manual/src/main.ts). */
const MANUAL_ROUTE = /^\/(monsters|monster-random|my-monsters|my-encounters|encounter-builder|about|monster\/[^/]+|malice\/[^/]+)\/?$/

/** Addresses of earlier releases and short names. */
const REDIRECTS = {
  '/director-v1': '/apps/director/',
  '/director-v1/index.html': '/apps/director/',
  '/director': '/apps/director/',
  '/recursos.html': '/apps/resources/',
  '/resources': '/apps/resources/',
  '/player': '/apps/player/',
  '/apps/player': '/apps/player/',
  '/apps/director': '/apps/director/',
  '/apps/resources': '/apps/resources/',
}

export const findRedirect = pathname => REDIRECTS[pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname]

/** Returns { file, contentType } or null when nothing may be served for that path. */
export async function resolveFile(root, pathname) {
  let relative = MANUAL_ROUTE.test(pathname) ? '/index.html' : pathname
  if (relative.endsWith('/')) relative += 'index.html'
  // Backslashes, NUL, alternate data streams and dot-segments have no legitimate use here.
  if (/[\\\0:]/.test(relative) || relative.split('/').some(segment => segment.startsWith('.'))) return null

  const contentType = CONTENT_TYPES[path.extname(relative).toLowerCase()]
  if (!contentType) return null
  try {
    // realpath resolves links, so a link inside the folder cannot expose a file outside it.
    const file = await fs.realpath(path.join(root, relative))
    if (!file.startsWith(root + path.sep) || !(await fs.stat(file)).isFile()) return null
    return { file, contentType }
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'ENAMETOOLONG', 'EINVAL'].includes(error.code)) return null
    throw error
  }
}
