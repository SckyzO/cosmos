import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import type { Rolldown } from 'tsdown';

/**
 * A sub-path entry (`@sckyzo/cosmos-react/code`, the folder `src/code/`) is one file,
 * `dist/code/index.js`, next to the tree of the root entry, one file per module. What the folder
 * imports from the rest of src is the built file of that module (`../ui/Popover.js`), never a copy,
 * so a context or a piece of module state (the overlay stack, the ticker) exists once.
 */

const toPosix = (path: string) => path.split(sep).join('/');

const isInside = (dir: string, file: string) => {
  const path = relative(dir, file);
  return path !== '' && !path.startsWith('..') && !isAbsolute(path);
};

/**
 * For the build of the tree: it reaches the sub-path entries too, so that a module only they import
 * gets its file, and leaves the files of their folders to their own builds. A module may not import
 * a sub-path folder from outside it: the root entry would then load its optional peer.
 */
export const leaveOutSubpaths = (folders: string[], srcDir = 'src'): Rolldown.Plugin => {
  const dirs = folders.map((folder) => resolve(srcDir, folder));
  const folderOf = (file: string) => dirs.find((dir) => isInside(dir, file));
  return {
    name: 'leave-out-subpaths',
    async resolveId(source, importer, options) {
      if (!importer || !source.startsWith('.')) return null;
      const target = await this.resolve(source, importer, { ...options, skipSelf: true });
      const folder = target && folderOf(target.id);
      if (folder && folder !== folderOf(importer)) {
        this.error(
          `${source} (from ${toPosix(relative(process.cwd(), importer))}): a module may not import a sub-path entry's folder, built as one file`
        );
      }
      return target;
    },
    generateBundle(_, bundle) {
      for (const name of Object.keys(bundle)) {
        if (folders.some((folder) => name.startsWith(`${folder}/`))) delete bundle[name];
      }
    },
  };
};

/**
 * For the build of one sub-path folder: a module it imports from outside is the built file, given as
 * it is written in `dist/<folder>/index.js`.
 */
export const importBuiltModules = (
  folder: string,
  extension: '.js' | '.cjs',
  srcDir = 'src'
): Rolldown.Plugin => {
  const root = resolve(srcDir);
  const dir = resolve(root, folder);
  return {
    name: 'import-built-modules',
    async resolveId(source, importer, options) {
      if (!importer || !source.startsWith('.')) return null;
      const target = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!target || !isInside(root, target.id) || isInside(dir, target.id)) return target;
      const id = toPosix(relative(dir, target.id)).replace(/\.tsx?$/, extension);
      return { id, external: true, moduleSideEffects: false };
    },
  };
};
