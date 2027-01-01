import type { ApiExample } from './examples';
import type {
  ApiComponent,
  ApiNative,
  ApiPart,
  ApiProp,
  ApiProps,
  ApiType,
  ApiTypeText,
} from './read';

// Writes the pages of docs/api/ from what read.ts found: one per Storybook group, and the index.

const STORYBOOK = 'https://sckyzo.github.io/cosmos/';
const NOTE =
  'A default is read in the code. One with a `*` is given by the comment of the prop alone.';
const NOTICE = '<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->';

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const pageOf = (group: string) => `${slug(group)}.md`;
/** The anchor GitHub gives a heading. */
const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^\w\- ]/g, '')
    .replace(/ /g, '-');
const typeHeading = (name: string) => `${name} (type)`;

/** `text` with `edit` applied outside its code, where a `<` shows as it is: between backticks, or
 * indented by four spaces after an empty line. */
const outsideCode = (text: string, edit: (text: string) => string) =>
  text
    .split(/(```[\s\S]*?```|(?<=^|\n\n) {4}.*(?:\n+ {4}.*)*|`[^`]*`)/)
    .map((part, index) => (index % 2 ? part : edit(part)))
    .join('');
/** `character` behind a backslash, unless the comment put one there: two would undo each other. */
const escaped = (text: string, character: '<' | '|') =>
  text.replace(/\\.|[<|]/g, (found) => (found === character ? `\\${found}` : found));
const prose = (text: string) => outsideCode(text, (part) => escaped(part, '<'));
const code = (text: string) => (text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``);

/** A table cell is one line, and a `|` closes it, even in code. */
const cell = (text: string) =>
  escaped(
    text
      .trim()
      .replace(/\n\s*\n|\n\s*(?=[-*] )/g, '<br>')
      .replace(/\s*\n\s*/g, ' '),
    '|'
  );

const typeCell = (type: ApiTypeText) =>
  'values' in type ? type.values.map(code).join(', ') : code(type.code);

/** The comment of a prop, else what the code tells of it. */
const about = ({ description, told }: ApiProp) => {
  if (!told) return prose(description);
  if ('onRoot' in told) return 'Classes added to the root element.';
  const links = told.textsOf.map(
    ({ component, group }) => `[${code(component)}](${pageOf(group)}#${anchor(component)})`
  );
  return `The texts of ${list(links)}.`;
};

/** The `*` marks a default that only the comment gives, `note` says so at the top of the page. */
const table = (props: ApiProp[], marked: boolean) =>
  [
    '| Prop | Type | Default | Description |',
    '| --- | --- | --- | --- |',
    ...props.map((prop) => {
      const given = prop.default && code(prop.default) + (marked && prop.fromComment ? '\\*' : '');
      const value = prop.required ? '**required**' : (given ?? '–');
      const cells = [code(prop.name), typeCell(prop.type), value, about(prop)];
      return `| ${cells.map(cell).join(' | ')} |`.replace(/ {2,}/g, ' ');
    }),
  ].join('\n');

const list = (items: string[], last = 'and') =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${last} ${items.at(-1)}`;

const propsBlocks = ({ shared, forms, native }: ApiProps, marked = true): string[] => {
  const blocks = shared.length ? [table(shared, marked)] : [];
  if (forms.length) {
    blocks.push('These sets of props exclude each other.');
    for (const form of forms) {
      const picked = form.with.map(
        ({ name, value }) => code(name) + (value ? ` set to ${code(value)}` : '')
      );
      // A prop the other sets ask for: this one goes without it, or gives it its own value.
      const own = (name: string) => form.props.find((prop) => prop.name === name);
      const without = form.without.filter((name) => !own(name)).map(code);
      const left = [
        ...form.without
          .flatMap((name) => own(name) ?? [])
          .map(({ name, type }) => `With ${code(name)} left out or set to ${typeCell(type)}`),
        ...(without.length ? [`Without ${list(without, 'or')}`] : []),
      ];
      blocks.push(
        `${picked.length ? `With ${list(picked)}` : left.join('. ') || 'Or'}:`,
        table(form.props, marked)
      );
    }
  }
  const isData = ({ of }: ApiNative) => of === 'data-*';
  const bases = native.filter((base) => !isData(base));
  if (bases.length) {
    const named = bases.map(({ of, from, except }) => {
      const base = from ? `${code(of)} from ${code(from)}` : code(`<${of}>`);
      return (
        (of === '*' ? 'any HTML element' : base) +
        (except.length ? `, except ${list(except.map(code))}` : '')
      );
    });
    blocks.push(`${blocks.length ? 'Also takes the other' : 'Takes the'} props of ${list(named)}.`);
  }
  if (native.some(isData)) blocks.push('Also takes `data-*` attributes.');
  return blocks.length ? blocks : ['Takes no props.'];
};

/** A comment that opens with the component's name says it twice under its heading. */
const intro = ({ name, description }: ApiPart) => {
  const parts = name.split('.').join('\\.');
  const text = description.replace(new RegExp(`^${parts}\\s+[—–-]+\\s+`), '');
  return text === description ? prose(text) : prose(text[0].toUpperCase() + text.slice(1));
};

const partBlocks = (part: ApiPart) => [
  ...(part.description ? [intro(part)] : []),
  ...part.examples.map((example) =>
    example.includes('```') ? example : `\`\`\`tsx\n${example}\n\`\`\``
  ),
];

const exampleBlocks = ({ about, code }: ApiExample) => [
  ...(about ? [prose(about)] : []),
  `\`\`\`tsx\n${code}\n\`\`\``,
];

const typeBlocks = (type: ApiType) => [
  `### ${typeHeading(type.name)}`,
  ...(type.description ? [prose(type.description)] : []),
  ...(type.members ? propsBlocks(type.members, false) : [`\`\`\`ts\n${type.code}\n\`\`\``]),
];

/** A component with no example of its own names the ones that use it in theirs. */
const componentBlocks = (
  component: ApiComponent,
  examples: ApiExample[],
  users: ApiComponent[]
) => {
  const { name, from, heading, title, group, parts, types, cites } = component;
  const used = users.map(
    (user) =>
      `[${code(user.heading)}](${user.group === group ? '' : pageOf(user.group)}#${anchor(user.heading)})`
  );
  const links = [
    ...types.map((type) => `[${code(type.name)}](#${anchor(typeHeading(type.name))})`),
    ...cites.map((cited) => {
      const page = cited.group === group ? '' : pageOf(cited.group);
      const target = cited.component ?? typeHeading(cited.name);
      return `[${code(cited.name)}](${page}#${anchor(target)})`;
    }),
  ];
  return [
    `## ${heading}`,
    ...partBlocks(component),
    // An example starts with that line.
    ...(examples.length
      ? examples.flatMap(exampleBlocks)
      : [`\`\`\`tsx\nimport { ${name} } from '${from}';\n\`\`\``]),
    ...(used.length ? [`Used in the example of ${list(used)}.`] : []),
    ...(title ? [`[${title} in Storybook](${STORYBOOK}?path=/docs/${slug(title)}--docs)`] : []),
    ...propsBlocks(component.props),
    ...(links.length ? [`Types: ${links.join(', ')}.`] : []),
    ...parts.flatMap((part) => [
      `### ${part.name}`,
      ...partBlocks(part),
      ...propsBlocks(part.props),
    ]),
    ...types.flatMap(typeBlocks),
  ];
};

/** The pages, by file name. */
export const renderApi = (
  components: ApiComponent[],
  examples = new Map<string, ApiExample[]>()
): Record<string, string> => {
  const stray = [...examples].filter(([name]) => !components.some((c) => c.name === name));
  if (stray.length)
    throw new Error(
      `docs/api: ${stray.flatMap(([, own]) => own.map(({ file }) => file)).join(', ')}: no component of that name`
    );
  const examplesOf = ({ name }: ApiComponent) => examples.get(name) ?? [];
  const usersOf = (component: ApiComponent) => {
    if (examplesOf(component).length) return [];
    const tag = new RegExp(`<${component.name}[\\s/>]`);
    return components.filter((other) => examplesOf(other).some(({ code }) => tag.test(code)));
  };

  const groups = new Map<string, ApiComponent[]>();
  for (const component of components)
    groups.set(component.group, [...(groups.get(component.group) ?? []), component]);

  const page = (blocks: string[]) => `${blocks.join('\n\n')}\n`;
  const pages = [...groups].map(([group, members]) => [
    pageOf(group),
    page([
      `# ${group}: props`,
      NOTICE,
      `The props of the components of the ${group} group. [All the groups](README.md).`,
      NOTE,
      ...members.flatMap((component) =>
        componentBlocks(component, examplesOf(component), usersOf(component))
      ),
    ]),
  ]);
  const index = page([
    '# Props reference',
    NOTICE,
    'Every component of `@sckyzo/cosmos-react` and `@sckyzo/cosmos-charts`, with its props: type, ' +
      'default and description. One page per group of the ' +
      `[Storybook](${STORYBOOK}), which shows them live. The [documentation](../README.md) has the ` +
      'setup and the guides.',
    ...[...groups].flatMap(([group, members]) => [
      `## ${group}`,
      list(
        members.map(({ heading }) => `[${code(heading)}](${pageOf(group)}#${anchor(heading)})`)
      ) + '.',
    ]),
  ]);
  return Object.fromEntries([['README.md', index], ...pages]);
};
