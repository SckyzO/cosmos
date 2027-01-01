import { readdirSync, readFileSync } from 'node:fs';
import type { ApiComponent } from './read';

// The examples docs/api/ shows: the files of apps/storybook/examples/, which the app typechecks and
// lints like its stories. `Modal.tsx` goes under Modal, and `Modal.form.tsx` after it. The comment
// that opens a file says what it shows, and becomes the line above the code.
//
// A component with no file of its own links the examples that use it. One that no example shows
// fails `make api-docs` and api-docs.spec.ts.

export type ApiExample = {
  file: string;
  /** What the comment that opens the file says. */
  about: string;
  code: string;
};

/** The examples by the name of their component. */
export type ApiExamples = Map<string, ApiExample[]>;

/** The examples, from the sources of the files by name. */
export const readExamples = (files: Record<string, string>) => {
  const examples: ApiExamples = new Map();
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

const imports = (code: string, { name, from }: ApiComponent) =>
  new RegExp(`import \\{[^}]*\\b${name}\\b[^}]*\\} from '${from}'`).test(code);

const draws = (code: string, component: ApiComponent) =>
  imports(code, component) && new RegExp(`<${component.name}[\\s/<>]`).test(code);

/** The examples of a component: the ones named after it that import it from its own entry, since
 * two entries can hold a component of one name. */
export const examplesOf = (component: ApiComponent, examples: ApiExamples) =>
  (examples.get(component.name) ?? []).filter(({ code }) => imports(code, component));

/** The components whose examples use one that has none of its own. */
export const usersOf = (
  component: ApiComponent,
  components: ApiComponent[],
  examples: ApiExamples
) =>
  examplesOf(component, examples).length
    ? []
    : components.filter((other) =>
        examplesOf(other, examples).some(({ code }) => draws(code, component))
      );

/** The components no example shows. */
export const withoutExample = (components: ApiComponent[], examples: ApiExamples) =>
  components
    .filter(
      (component) =>
        !examplesOf(component, examples).length && !usersOf(component, components, examples).length
    )
    .map(({ heading }) => heading);

/** The files named after no component they import. */
export const strayExamples = (components: ApiComponent[], examples: ApiExamples) => {
  const placed = new Set(components.flatMap((component) => examplesOf(component, examples)));
  return [...examples.values()]
    .flat()
    .filter((example) => !placed.has(example))
    .map(({ file }) => file);
};
