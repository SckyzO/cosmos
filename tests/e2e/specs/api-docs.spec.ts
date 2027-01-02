import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import ts from 'typescript';
import { readExamples, repoExamples, withoutExample } from '../checks/api-docs/examples';
import { readApi, repoApi, undescribedProps, type ApiComponent } from '../checks/api-docs/read';
import { renderApi } from '../checks/api-docs/render';

// docs/api/ is the reference of the props, written by `make api-docs` from the TypeScript sources of
// cosmos-react and cosmos-charts. The last tests compare it with the sources; the first ones hold the
// generator to its rules, on small sources compiled in memory.

const root = fileURLToPath(new URL('../../..', import.meta.url));

/** The components of a package made of `files`, their paths relative to `packages/react/src`. */
const componentsOf = (files: Record<string, string>, entries: Record<string, string> = {}) => {
  const src = `${root}packages/react/src/`;
  const sources = new Map(Object.entries(files).map(([name, text]) => [src + name, text]));
  const options: ts.CompilerOptions = {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => sources.has(file) || fileExists(file);
  host.readFile = (file) => sources.get(file) ?? readFile(file);
  host.getSourceFile = (file, version, ...rest) => {
    const text = sources.get(file);
    return text === undefined
      ? getSourceFile(file, version, ...rest)
      : ts.createSourceFile(file, text, version, true);
  };
  const program = ts.createProgram([...sources.keys()], options, host);
  const all = Object.entries({ '@sckyzo/cosmos-react': 'entry.ts', ...entries });
  return readApi(program, {
    root,
    entries: Object.fromEntries(all.map(([from, file]) => [from, src + file])),
  });
};

/** Its pages. */
const pagesOf = (...from: Parameters<typeof componentsOf>) => renderApi(componentsOf(...from));

const story = (title: string, component: string, from: string, more = `tags: ['autodocs']`) =>
  `import { ${component} } from '${from}';
   const meta = { title: '${title}', component: ${component}, ${more} };
   export default meta;`;

/** The row of a prop, as its cells. */
const row = (page: string | undefined, prop: string) =>
  page
    ?.split('\n')
    .find((line) => line.startsWith(`| \`${prop}\` |`))
    ?.split(/(?<!\\)\|/)
    .slice(2, -1)
    .map((cell) => cell.trim());

const BOX = `
  type Intent = 'neutral' | 'brand' | 'danger' | 'success';
  export type BoxSize = 'sm' | 'md' | 'lg';
  export type BoxProps = {
    /** Its width. */
    size?: BoxSize;
    intent?: Extract<Intent, 'success' | 'brand'>;
    /** Called once \`a | b\` is read,
     * from <main>. */
    onRead: (value: string | null) => void;
    /** Rows shown. Default \`10\`. */
    rows?: number;
    steps?: readonly number[];
  };
  const STEPS = [1, 2] as const;
  /** Box — a frame around its content. */
  export const Box = ({ size = 'md', intent, onRead, rows, steps = STEPS }: BoxProps) =>
    <i onClick={() => onRead(size)}>{intent}{rows}{steps}</i>;`;

test.describe('the generator', () => {
  test('writes a component with its import, its Storybook page and its props', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Box';`,
      'Box.tsx': BOX,
      'Box.stories.tsx': story('Data Display/Box', 'Box', './Box'),
    })['data-display.md'];
    expect(page).toContain('## Box\n\nA frame around its content.\n');
    expect(page).toContain(`import { Box } from '@sckyzo/cosmos-react';`);
    expect(page).toContain('https://sckyzo.github.io/cosmos/?path=/docs/data-display-box--docs');
    expect(row(page, 'size')).toEqual(["`'sm'`, `'md'`, `'lg'`", "`'md'`", 'Its width.']);
    // In the order of the source, not in the checker's.
    expect(row(page, 'intent')?.[0]).toBe("`'brand'`, `'success'`");
    expect(row(page, 'onRead')).toEqual([
      '`(value: string \\| null) => void`',
      '**required**',
      'Called once `a \\| b` is read, from \\<main>.',
    ]);
    // A default the code does not hold comes from the comment, and says so: one taken out of the code
    // changes the page. A constant gives its value.
    expect(row(page, 'rows')?.[1]).toBe('`10`\\*');
    expect(row(page, 'steps')?.[1]).toBe('`[1, 2]`');
  });

  test('lists the parts of a compound component under its exported name', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Panel';`,
      'Panel.tsx': `
        /** A panel. */
        const Root = ({ open }: { open: boolean }) => <i>{open}</i>;
        /** Its title row. */
        const Header = ({ title }: { title: string }) => <b>{title}</b>;
        export const Panel = Object.assign(Root, { Header });`,
      'Panel.stories.tsx': story('Overlays/Panel', 'Panel', './Panel'),
    })['overlays.md'];
    expect(page).toContain('## Panel\n\nA panel.\n');
    expect(page).toContain('### Panel.Header\n\nIts title row.\n');
    expect(page).not.toContain('Root');
    expect(row(page, 'open')?.[1]).toBe('**required**');
    expect(row(page, 'title')?.[0]).toBe('`string`');
  });

  test('lists the native props a component handles, and names the element for the others', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Push';`,
      'Push.tsx': `
        import type { ButtonHTMLAttributes, ComponentPropsWithRef } from 'react';
        export type PushProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> & {
          /** What it says. */
          children?: string;
        };
        export const Push = ({ children, type = 'button', ...rest }: PushProps) =>
          <button type={type} {...rest}>{children}</button>;
        export const Out = (props: ComponentPropsWithRef<'a'>) => <a {...props} />;`,
      'Push.stories.tsx': story('Atoms/Push', 'Push', './Push'),
    })['atoms.md'];
    expect(row(page, 'children')).toEqual(['`string`', '–', 'What it says.']);
    expect(row(page, 'type')?.[1]).toBe("`'button'`");
    // The component's own props come first.
    expect(page!.indexOf('| `children` |')).toBeLessThan(page!.indexOf('| `type` |'));
    expect(row(page, 'disabled')).toBeUndefined();
    expect(page).toContain('Also takes the other props of `<button>`, except `title`.');
    // Out has no story of its own: it goes with the component of its file.
    expect(page).toMatch(/## Out\n[^#]*Takes the props of `<a>`\./);
  });

  test('writes the props that exclude each other one form at a time', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Bar';`,
      'Bar.tsx': `
        type Base = { max?: number };
        type One = Base & { value?: number; parts?: undefined; steps?: undefined };
        type Many = Base & { parts: string[]; value?: undefined; steps?: undefined };
        type Run = Base & { steps: number; value?: undefined; parts?: undefined };
        export const Bar = (props: One | Many | Run) => {
          const { max = 100, value, parts } = props;
          return <i>{max}{value}{parts}</i>;
        };
        type Pick1 = { clearable?: false; onPick?: (id: string) => void };
        type Pick0 = { clearable: true; onPick?: (id: string | null) => void };
        export const Stages = ({ clearable, onPick }: Pick1 | Pick0) =>
          <i onClick={() => onPick?.('a')}>{clearable}</i>;`,
      'Bar.stories.tsx': story('Feedback/Bar', 'Bar', './Bar', 'subcomponents: { Stages }').replace(
        '{ Bar }',
        '{ Bar, Stages }'
      ),
    })['feedback.md'];
    const [bar, stages] = page!.split('## Stages');
    expect(row(bar, 'max')?.[1]).toBe('`100`');
    expect(stages).toContain('With `clearable` left out or set to `false`:');
    expect(bar).toMatch(/Without `parts` or `steps`:\n\n[^:]*`value`/);
    expect(bar).toMatch(/With `parts`:\n\n[^:]*`parts`/);
    const [, cleared] = stages.split('With `clearable` set to `true`:');
    expect(row(cleared, 'onPick')?.[0]).toBe('`(id: string \\| null) => void`');
  });

  test('describes the types the props name, once', () => {
    const pages = pagesOf({
      'entry.ts': `export * from './Grid'; export * from './types';`,
      'types.ts': `
        export type Align = 'start' | 'end';
        export type Column<T> = {
          /** Its title. */
          header: string;
          align?: Align;
          cell?: (row: T) => Cell;
        };
        export type Cell = string | { text: string };
        export type GridLabels = Record<'up' | 'down', string> & {
          /** The empty line. */
          empty: string;
          /** How many there are. Default \`3 rows\`. */
          count: (n: number) => string;
        };
        export type GridTexts = Partial<GridLabels>;
        const STATES = { up: 'Up', down: 'Down' };
        export const GRID_LABELS: GridLabels = {
          ...STATES,
          empty: 'No rows',
          count: (n) => n + ' rows',
        };`,
      'Grid.tsx': `
        import type { Align, Column, GridLabels, GridTexts } from './types';
        type GridProps<T> = { columns: Column<T>[]; aligns?: Align[]; labels?: Partial<GridLabels> };
        export const Grid = <T,>({ columns, aligns, labels }: GridProps<T>) =>
          <i>{columns.length}{aligns}{labels?.empty}</i>;
        export const Rows = ({ columns }: { columns: Column<string>[]; texts?: GridTexts }) =>
          <i>{columns.length}</i>;`,
      'Grid.stories.tsx': story('Tables/Grid', 'Grid', './Grid'),
    });
    const page = pages['tables.md'];
    const labels = pages['labels/tables.md'];
    expect(row(page, 'columns')?.[0]).toBe('`Column<T>[]`');
    expect(page?.match(/### Column \(type\)/g)).toHaveLength(1);
    expect(row(page, 'header')).toEqual(['`string`', '**required**', 'Its title.']);
    expect(row(page, 'align')?.[0]).toBe("`'start'`, `'end'`");
    // An app gives the labels it translates, and leaves the others in English.
    expect(row(labels, 'empty')).toEqual(['`string`', "`'No rows'`", 'The empty line.']);
    expect(row(labels, 'down')).toEqual(['`string`', "`'Down'`", '']);
    expect(row(labels, 'count')?.[1]).toBe('`3 rows`');
    expect(labels).not.toContain('Record');
    // On a page of their own, which the props link: context7.json leaves these tables out.
    expect(page).not.toContain('The empty line.');
    expect(page).toContain('[`GridLabels`](labels/tables.md#gridlabels-type)');
    expect(labels).toContain('## GridLabels (type)');
    expect(labels).toContain('(../tables.md)');
    expect(page).toContain('type GridTexts = Partial<GridLabels>;');
    expect(page).toContain('type Cell = string | { text: string };');
    expect(page).toContain("type Align = 'start' | 'end';");
    expect(page!.split('## Rows')[1]).toContain('[`Column`](#column-type)');
  });

  test('links the page of the component, not the page of one of its features', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Box';`,
      'Box.tsx': BOX,
      'A.stories.tsx': story(
        'Data/Box and export',
        'Box',
        './Box',
        `tags: ['autodocs', 'not-a-component']`
      ),
      'B.stories.tsx': story('Data/Box', 'Box', './Box'),
    })['data.md'];
    expect(page?.match(/^## /gm)).toHaveLength(1);
    expect(page).toContain('/docs/data-box--docs');
  });

  test('finds a default in the comment, whichever way it is written', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Tag';`,
      'Tag.tsx': `
        type Size = 'sm' | 'md';
        export const Tag = (props: {
          /** \`md\` (default) is 36px high, \`sm\` 28px. */
          size?: Size;
          /** Between them. Default
           * \`sm\`. */
          gap?: Size;
          /** Folds. Default off. */
          fold?: boolean;
          /** Most shown. Default: 99. */
          most?: number;
          /** Default \`LabelsProvider\`'s \`locale\`. */
          locale?: string;
        }) => <i {...props} />;`,
      'Tag.stories.tsx': story('Atoms/Tag', 'Tag', './Tag'),
    })['atoms.md'];
    expect(row(page, 'size')?.[1]).toBe("`'md'`\\*");
    expect(row(page, 'gap')?.[1]).toBe("`'sm'`\\*");
    expect(row(page, 'fold')?.[1]).toBe('`false`\\*');
    expect(row(page, 'most')?.[1]).toBe('`99`\\*');
    expect(row(page, 'locale')?.[1]).toBe('–');
  });

  test('escapes a tag and a pipe once, even one the comment escapes itself', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Note';`,
      'Note.tsx': String.raw`
        export type NoteProps = {
          /** Named "<row> key", or "\<row> key", in a | b or a \| b. */
          name?: string;
        };
        export const Note = ({ name }: NoteProps) => <i>{name}</i>;`,
      'Note.stories.tsx': story('Forms/Note', 'Note', './Note'),
    })['forms.md'];
    expect(page).toContain(String.raw`Named "\<row> key", or "\<row> key", in a \| b or a \| b.`);
  });

  test('leaves the code of a comment as it is written', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Frame';`,
      'Frame.tsx': `
        /**
         * Frame, around a <main>:
         *
         *     <Frame title="Racks">
         *       <b>Row</b>
         *
         *       <i>Node</i>
         *     </Frame>
         *
         * Or a <nav>.
         */
        export const Frame = ({ title }: {
          /** Its title. */
          title?: string;
        }) => <i>{title}</i>;`,
      'Frame.stories.tsx': story('Layout/Frame', 'Frame', './Frame'),
    })['layout.md'];
    expect(page).toContain(`Frame, around a \\<main>:

    <Frame title="Racks">
      <b>Row</b>

      <i>Node</i>
    </Frame>

Or a \\<nav>.`);
  });

  test('names an exported constant too long to write out', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Range';`,
      'Range.tsx': `
        export const RANGES = ['last 5 minutes', 'last 15 minutes', 'last hour', 'last day', 'the last seven days'];
        export const Range = ({ ranges = RANGES }: { ranges?: string[] }) => <i>{ranges}</i>;`,
      'Range.stories.tsx': story('Forms/Range', 'Range', './Range'),
    })['forms.md'];
    expect(row(page, 'ranges')?.[1]).toBe('`RANGES`');
  });

  test('reads the defaults of the component that gets every prop', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Gauge';`,
      'Gauge.tsx': `
        type Props = { max?: number; size?: number; ring?: boolean };
        const Ring = ({ max = 100, size = 40 }: Props) => <i>{max}{size}</i>;
        const Line = ({ max = 100, size = 8 }: Props) => <b>{max}{size}</b>;
        export const Gauge = (props: Props) =>
          props.ring ? <Ring {...props} /> : <Line {...props} />;`,
      'Gauge.stories.tsx': story('Feedback/Gauge', 'Gauge', './Gauge'),
    })['feedback.md'];
    expect(row(page, 'max')?.[1]).toBe('`100`');
    // Two defaults: the table can't give one.
    expect(row(page, 'size')?.[1]).toBe('–');
  });

  test('says where the class goes when the code shows it and the comment does not', () => {
    const page = pagesOf({
      'clsx.ts': `export const clsx = (...parts: unknown[]) => parts.join(' ');`,
      'entry.ts': `export * from './Panel';`,
      'Panel.tsx': `
        import { createContext } from 'react';
        import { clsx } from './clsx';
        const Open = createContext(false);
        type PanelProps = { className?: string; empty?: boolean };
        export const Panel = ({ className, empty }: PanelProps) => {
          const root = clsx('p-4', className);
          if (empty) return <p className={root} />;
          return <Open.Provider value><div className={root}><i /></div></Open.Provider>;
        };
        export const Wrapper = (props: PanelProps) => <Panel {...props} />;
        export const Rest = ({ empty, ...rest }: PanelProps) => <div {...rest}>{empty}</div>;
        export const Dropped = ({ className, ...rest }: PanelProps) =>
          <div {...rest}><i className={className} /></div>;
        export const Joined = ({ className }: { className?: string }) =>
          <div className={\`p-4 \${className ?? ''}\`} />;
        export const Replaced = ({ className }: { className?: string }) =>
          <div className={clsx('p-4', className ?? 'max-w-sm')} />;
        export const Named = ({ className }: { className?: string }) => {
          const Tag = className ? 'b' : 'i';
          return className === '' ? null : <Tag className={className} />;
        };
        /** The class is on the button. */
        export const Inner = ({ className }: { className?: string }) =>
          <div><button className={className} /></div>;
        export const Partly = ({ className, empty }: PanelProps) =>
          empty ? <p /> : <div className={className} />;
        export const Sometimes = ({ className, empty }: PanelProps) =>
          <div className={empty ? className : undefined} />;
        export const Told = ({ className }: {
          /** Classes of the frame. */
          className?: string;
        }) => <div className={className} />;
        export const Native = ({ className }: React.HTMLAttributes<HTMLDivElement>) =>
          <div className={className} />;`,
      'Panel.stories.tsx': story('Layout/Panel', 'Panel', './Panel'),
    })['layout.md'];
    const block = (name: string) => page?.split(`## ${name}\n`)[1].split('\n## ')[0];
    for (const name of ['Panel', 'Wrapper', 'Rest', 'Joined', 'Named'])
      expect(block(name), name).toMatch(/akes .*`className` \(on the root element\)/);
    // Not on the root, or not always: a comment has to say it.
    for (const name of ['Inner', 'Dropped', 'Partly', 'Sometimes', 'Replaced', 'Native'])
      expect(block(name), name).toMatch(/akes .*`className`(?! \()/);
    expect(row(block('Told'), 'className')?.[2]).toBe('Classes of the frame.');
  });

  test('names in one sentence the plain props a table has nothing to say of', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Tag';`,
      'Tag.tsx': `
        import type { ComponentPropsWithRef, CSSProperties, ReactNode, Ref } from 'react';
        type TagProps = {
          /** Its text. */
          label?: string;
          className?: string;
          style?: CSSProperties;
          ref?: Ref<HTMLElement>;
        };
        export const Tag = ({ label, className, style, ref }: TagProps) =>
          <b ref={ref} className={className} style={style}>{label}</b>;
        export const Bare = ({ className }: { className?: string }) => <b className={className} />;
        export const Push = ({ className, ...rest }: ComponentPropsWithRef<'button'>) =>
          <button className={className} {...rest} />;
        export const Kept = ({ children, className = 'p-4', ref }: {
          children: ReactNode;
          className?: string;
          /** The element that scrolls. */
          ref?: Ref<HTMLElement>;
        }) => <b ref={ref} className={className}>{children}</b>;`,
      'Tag.stories.tsx': story('Data/Tag', 'Tag', './Tag'),
    })['data.md'];
    const block = (name: string) => page?.split(`## ${name}\n`)[1].split('\n## ')[0];
    expect(row(block('Tag'), 'label')?.[2]).toBe('Its text.');
    for (const prop of ['className', 'style', 'ref'])
      expect(row(block('Tag'), prop), prop).toBeUndefined();
    expect(block('Tag')).toContain(
      'Also takes `className` (on the root element), `style` and `ref` (`Ref<HTMLElement>`).'
    );
    // Nothing else: no empty table.
    expect(block('Bare')).toContain('Takes `className` (on the root element).');
    expect(block('Bare')).not.toContain('| Prop |');
    expect(block('Push')).toContain('akes `className` and the other props of `<button>`.');
    // A prop the component needs, one with a default or a comment: each keeps its row.
    expect(row(block('Kept'), 'children')?.[1]).toBe('**required**');
    expect(row(block('Kept'), 'className')?.[1]).toBe("`'p-4'`");
    expect(row(block('Kept'), 'ref')?.[2]).toBe('The element that scrolls.');
  });

  test('says whose texts a key of the labels holds, from the components that take them', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Provider'; export * from './Pager'; export * from './labels';`,
      'labels.ts': `
        export type PagerLabels = { /** The button. */ next: string };
        export type StateLabels = { ok: string };
        export type AppLabels = {
          pager: PagerLabels;
          /** The states, in every table. */
          state: StateLabels;
        };
        export type LabelsInput = { [K in keyof AppLabels]?: Partial<AppLabels[K]> };`,
      'Provider.tsx': `
        import type { LabelsInput } from './labels';
        export const Provider = ({ labels }: { labels?: LabelsInput }) => <i>{!!labels}</i>;`,
      'Pager.tsx': `
        import type { PagerLabels } from './labels';
        type PagerProps = { labels?: Partial<PagerLabels> };
        export const Pager = ({ labels }: PagerProps) => <i>{labels?.next}</i>;
        const Item = ({ labels }: PagerProps) => <i>{labels?.next}</i>;
        export const Steps = Object.assign(() => <i />, { Item });
        const useLabels = (key: string) => key;
        /** Takes no labels, and writes them all the same. */
        export const Rows = () => <i>{useLabels('pager')}</i>;`,
      'Provider.stories.tsx': story('Foundations/Provider', 'Provider', './Provider'),
      'Pager.stories.tsx': story('Navigation/Pager', 'Pager', './Pager'),
    })['foundations.md'];
    expect(row(page, 'pager')?.[2]).toBe(
      'The texts of [`Pager`](navigation.md#pager), [`Rows`](navigation.md#rows) and ' +
        '[`Steps`](navigation.md#steps).'
    );
    expect(row(page, 'state')?.[2]).toBe('The states, in every table.');
  });

  test('names what the other props come from', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Fold';`,
      'Fold.tsx': `
        import * as RadixAccordion from '@radix-ui/react-accordion';
        import type { ComponentPropsWithRef } from 'react';
        type DataAttributes = { [name: \`data-\${string}\`]: string };
        type FieldProps = Omit<ComponentPropsWithRef<'input'>, 'size'> & { icon?: string };
        export const Fold = (props: ComponentPropsWithRef<typeof RadixAccordion.Item>) =>
          <RadixAccordion.Item {...props} />;
        export const Field = ({ hint, ...rest }: Omit<FieldProps, 'icon' | 'type'> & { hint?: string }) =>
          <input {...rest} title={hint} />;
        export const Row = ({ id, ...rest }: DataAttributes & { id: string }) => <i id={id} {...rest} />;`,
      'Fold.stories.tsx': story('Data/Fold', 'Fold', './Fold'),
    })['data.md'];
    expect(page).toContain('Takes the props of `Accordion.Item` from `@radix-ui/react-accordion`.');
    // `icon` is no prop of an input.
    expect(page).toContain('Also takes the other props of `<input>`, except `type` and `size`.');
    expect(page).toContain('Also takes `data-*` attributes.');
  });

  test('links no docs page when the stories have none', () => {
    const page = pagesOf({
      'entry.ts': `export * from './Box';`,
      'Box.tsx': BOX,
      'Box.stories.tsx': story('Data/Box', 'Box', './Box', `tags: ['!autodocs']`),
    })['data.md'];
    expect(page).toContain('## Box');
    expect(page).not.toContain('path=/docs/');
  });

  test('keeps apart two components of one name, from two entries', () => {
    const page = pagesOf(
      {
        'entry.ts': `export * from './Box';`,
        'Box.tsx': BOX,
        'Box.stories.tsx': story('Media/Box', 'Box', './Box'),
        'code/index.ts': `export * from './Box';`,
        'code/Box.tsx': `
          /** Colours what it holds. */
          export const Box = ({ language }: { language: string }) => <i>{language}</i>;`,
      },
      { '@sckyzo/cosmos-react/code': 'code/index.ts' }
    )['media.md'];
    expect(page).toContain('## Box\n\nA frame');
    expect(page).toContain('## Box (@sckyzo/cosmos-react/code)\n\nColours what it holds.');
    expect(page).toContain(`import { Box } from '@sckyzo/cosmos-react/code';`);
  });

  test('fails on a component it cannot place or read, and names it', () => {
    expect(() => pagesOf({ 'entry.ts': `export * from './Box';`, 'Box.tsx': BOX })).toThrow(
      /Box.*no Storybook group/
    );
    expect(() =>
      pagesOf({
        'entry.ts': `export * from './Loose';`,
        'Loose.tsx': `export const Loose = (props: any) => <i>{props.a}</i>;`,
        'Loose.stories.tsx': story('Data/Loose', 'Loose', './Loose'),
      })
    ).toThrow(/Loose.*props/);
  });

  test('fails on a type the props name and the package keeps to itself', () => {
    const meter = (level: string) => ({
      'entry.ts': `export * from './Meter';`,
      'Meter.tsx': `
        type Tone = 'low' | 'high';
        ${level} Level = { at: number };
        type MeterProps = { levels: Level[]; tone?: Tone };
        export const Meter = ({ levels, tone }: MeterProps) => <i>{levels.length}{tone}</i>;`,
      'Meter.stories.tsx': story('Data/Meter', 'Meter', './Meter'),
    });
    expect(() => pagesOf(meter('type'))).toThrow(/Level.*not exported/);
    // The values of `Tone` are written in its place, and the component's own props are its table: a
    // reader looks for neither.
    expect(pagesOf(meter('export type'))['data.md']).toContain('### Level (type)');
  });

  test.describe('with examples', () => {
    const files = {
      'entry.ts': `export * from './Box';\nexport * from './Row';\nexport * from './Rows';`,
      'Box.tsx': BOX,
      'Box.stories.tsx': story('Data/Box', 'Box', './Box'),
      'Row.tsx': `export const Row = () => <i />;`,
      'Row.stories.tsx': story('Lists/Row', 'Row', './Row'),
      'Rows.tsx': `export const Rows = () => <i />;`,
      'Rows.stories.tsx': story('Lists/Rows', 'Rows', './Rows'),
    };
    const plain = `import { Box, Row } from '@sckyzo/cosmos-react';

export function Racks() {
  return (
    <Box onRead={() => undefined}>
      <Row />
    </Box>
  );
}
`;
    const wide = `// Three columns from a <main> of 1024px,
// two below.

import { Box } from '@sckyzo/cosmos-react';

export const Wide = () => <Box size="lg" onRead={() => undefined} />;
`;
    const pages = (examples: Record<string, string>) =>
      renderApi(componentsOf(files), readExamples(examples));

    test('shows them under their component, the one named after it alone first', () => {
      const page = pages({ 'Box.wide.tsx': wide, 'Box.tsx': plain })['data.md'];
      // Each holds the import of the component: the line that only gives it is left out.
      expect(page).toContain(`## Box

A frame around its content.

\`\`\`tsx
${plain.trim()}
\`\`\`

Three columns from a \\<main> of 1024px, two below.

\`\`\`tsx
import { Box } from '@sckyzo/cosmos-react';

export const Wide = () => <Box size="lg" onRead={() => undefined} />;
\`\`\`

[Data/Box in Storybook]`);
    });

    test('links the example another component holds it in', () => {
      const page = pages({ 'Box.tsx': plain })['lists.md'];
      const [, row, rows] = page.split(/^## /m);
      expect(row).toContain(`import { Row } from '@sckyzo/cosmos-react';`);
      expect(row).toContain('Used in the example of [`Box`](data.md#box).');
      expect(rows).not.toContain('Used in');
    });

    test('tells two components of one name apart by the entry the example imports', () => {
      const own = `import { Box } from '@sckyzo/cosmos-react/code';

export const Big = () => <Box />;
`;
      const page = renderApi(
        componentsOf(
          {
            'entry.ts': `export * from './Box';`,
            'Box.tsx': `export const Box = () => <b />;`,
            'code/index.ts': `export * from './Box';`,
            'code/Box.tsx': `export const Box = () => <strong />;`,
            'Box.stories.tsx': story('Data/Box', 'Box', './Box'),
          },
          { '@sckyzo/cosmos-react/code': 'code/index.ts' }
        ),
        readExamples({ 'Box.tsx': plain, 'Box.big.tsx': own })
      )['data.md'];
      const [, box, big] = page.split(/^## /m);
      expect(box).toContain('export function Racks');
      expect(box).not.toContain('export const Big');
      expect(big).toContain('export const Big');
      expect(big).not.toContain('export function Racks');
    });

    test('fails on an example of no component', () => {
      expect(() => pages({ 'Bax.tsx': plain })).toThrow(/Bax\.tsx.*no component/);
      expect(() => pages({ 'Rows.tsx': plain })).toThrow(/Rows\.tsx.*no component/);
    });

    test('names the components with no example, their own or another one that uses them', () => {
      const components = componentsOf(files);
      expect(withoutExample(components, readExamples({ 'Box.tsx': plain }))).toEqual(['Rows']);
      expect(withoutExample(components, readExamples({}))).toEqual(['Box', 'Row', 'Rows']);
    });
  });

  test('names the props of ours nothing describes, and where they are', () => {
    const components = componentsOf({
      'entry.ts': `export * from './Meter';`,
      'Meter.tsx': `import type { ComponentPropsWithRef } from 'react';
        export type Level = {
          at: number;
          /** What it is called. */
          name: string;
        };
        export type MeterProps = ComponentPropsWithRef<'i'> & {
          levels: Level[];
          /** Its height. */
          size?: 'sm' | 'md';
          className?: string;
        };
        export const Meter = ({ levels, size, className, title }: MeterProps) => (
          <i className={className} title={title}>{levels.length}{size}</i>
        );`,
      'Meter.stories.tsx': story('Data/Meter', 'Meter', './Meter'),
    });
    // Not `className`, which the code describes, nor the props of the `<i>`.
    expect(undescribedProps(components)).toEqual([
      'Meter.levels (packages/react/src/Meter.tsx:8)',
      'Level.at (packages/react/src/Meter.tsx:3)',
    ]);
  });
});

test.describe('docs/api', () => {
  const folder = `${root}docs/api/`;
  let components: ApiComponent[];
  let pages: Record<string, string>;
  test.beforeAll(() => {
    components = repoApi(root);
    pages = renderApi(components, repoExamples(root));
  });

  test('is what the sources give', () => {
    const written = existsSync(folder)
      ? readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) =>
          name.endsWith('.md')
        )
      : [];
    expect(written.sort(), 'run `make api-docs`').toEqual(Object.keys(pages).sort());
    const behind = written.filter((name) => readFileSync(folder + name, 'utf8') !== pages[name]);
    expect(behind, 'pages behind the sources: run `make api-docs`').toEqual([]);
  });

  test('describes every prop of ours', () => {
    expect(undescribedProps(components), 'write a comment above each').toEqual([]);
  });

  test('shows every component in an example', () => {
    expect(
      withoutExample(components, repoExamples(root)),
      'write one in apps/storybook/examples/, named after the component'
    ).toEqual([]);
  });

  test('holds the components the Storybook manifest gives no props for', () => {
    const section = (page: string, name: string) =>
      pages[page]?.split(/^## /m).find((part) => part.startsWith(`${name}\n`));
    expect(row(section('overlays.md', 'Drawer'), 'side')?.[1]).toBe("`'end'`");
    expect(row(section('chat.md', 'Chatbot'), 'messages')?.[1]).toBe('**required**');
    expect(row(section('charts.md', 'WorldMap'), 'geography')?.[1]).toBe('**required**');
    expect(row(section('feedback.md', 'ProgressBar'), 'segments')).toBeDefined();
  });
});
