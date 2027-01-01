import { readdirSync, readFileSync } from 'node:fs';

// The examples docs/api/ shows: the files of apps/storybook/examples/, which the app typechecks and
// lints like its stories. `Modal.tsx` goes under Modal, and `Modal.form.tsx` after it. The comment
// that opens a file says what it shows, and becomes the line above the code.

export type ApiExample = {
  file: string;
  /** What the comment that opens the file says. */
  about: string;
  code: string;
};

/** The examples by component, from the sources of the files by name. */
export const readExamples = (files: Record<string, string>) => {
  const examples = new Map<string, ApiExample[]>();
  const stem = (file: string) => file.replace(/\.tsx$/, '');
  for (const file of Object.keys(files).sort((a, b) => (stem(a) < stem(b) ? -1 : 1))) {
    const [comment] = /^(?:\/\/.*\n)*/.exec(files[file]) ?? [''];
    const about = comment.replace(/^\/\/ ?/gm, '').replace(/\s*\n\s*/g, ' ');
    const component = file.split('.')[0];
    examples.set(component, [
      ...(examples.get(component) ?? []),
      { file, about: about.trim(), code: files[file].slice(comment.length).trim() },
    ]);
  }
  return examples;
};

/** The examples of the repository at `root`, which ends with a slash. */
export const repoExamples = (root: string) => {
  const folder = `${root}apps/storybook/examples/`;
  const names = readdirSync(folder).filter((name) => name.endsWith('.tsx'));
  return readExamples(
    Object.fromEntries(names.map((name) => [name, readFileSync(folder + name, 'utf8')]))
  );
};
