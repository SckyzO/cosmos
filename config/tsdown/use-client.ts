import type { Rolldown } from 'tsdown';

/**
 * `outputOptions.banner`: marks a file as a client module for React Server Components bundlers, in
 * ESM and CJS, entries and chunks. Rolldown writes it, so the source maps count its line.
 *
 * A file with no code of its own (an entry that re-exports the files of its components) goes
 * without: a client boundary can't re-export with `export *` (Next.js refuses it), and the files it
 * names carry the directive themselves.
 */
export const useClient = ({ modules }: Rolldown.RenderedChunk) =>
  Object.values(modules).some(({ code }) => code?.trim()) ? '"use client";' : '';
