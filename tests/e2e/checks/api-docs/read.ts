import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Reads the components of cosmos-react and cosmos-charts from their TypeScript sources, for the
// reference of docs/api/ (render.ts writes it, `make api-docs` runs both).
//
// It starts from what the packages export, so a name, an import line and a compound component's
// parts are the ones an app writes. The stories give each component its group, one page each. The
// props come from the type checker, which follows an intersection, an `Omit` and a type declared in
// another file; the manifest of the Storybook build does not (#884). Type texts are the ones of the
// source, not the checker's: a TypeScript update must not rewrite the pages.
//
// A component it can't place in a group or whose props it can't read is an error, never left out. So
// is a type the props name and the package does not export: an app can't import it.

/** The type of a prop: the values it takes, or the text of its type. */
export type ApiTypeText = { values: string[] } | { code: string };

export type ApiProp = {
  name: string;
  required: boolean;
  type: ApiTypeText;
  default?: string;
  /** The default is the one its comment gives: the code that takes the props apart shows none. */
  fromComment: boolean;
  description: string;
  /** What the code tells of a prop its comment says nothing of; render.ts puts it into words. */
  told?: ApiTold;
  /** Where a prop of ours is declared (`packages/react/src/ui/Tag.tsx:13`) when nothing describes it. */
  undescribed?: string;
};

/**
 * `onRoot`: a `className` the component puts on its outermost element. `textsOf`: a key of the labels
 * an app translates, with the components whose texts it holds.
 */
export type ApiTold = { onRoot: true } | { textsOf: { component: string; group: string }[] };

/**
 * What a component takes besides the props it names: the ones of an element (`button`, or `*` for the
 * attributes of any), of a component of the library `from`, or `data-*` attributes.
 */
export type ApiNative = { of: string; from?: string; except: string[] };

export type ApiProps = {
  /** The props that can always be given. */
  shared: ApiProp[];
  /** Sets that exclude each other, each with the props that pick it. Empty when there is one set. */
  forms: { with: { name: string; value?: string }[]; without: string[]; props: ApiProp[] }[];
  native: ApiNative[];
};

/** A type the props name: its members, or its source. */
export type ApiType = {
  name: string;
  description: string;
  members?: ApiProps;
  code?: string;
};

export type ApiPart = {
  name: string;
  description: string;
  examples: string[];
  props: ApiProps;
};

export type ApiComponent = ApiPart & {
  from: string;
  /** Its name, with the entry when two entries export one of that name. */
  heading: string;
  group: string;
  /** The title of its Storybook docs page; none for a component that has none. */
  title?: string;
  parts: ApiPart[];
  /** The types described with this component. */
  types: ApiType[];
  /** The types and props it names that are described with another component. */
  cites: { name: string; component?: string; group: string }[];
};

type Page = { title: string; group: string; feature: boolean; docs: boolean; main: boolean };
type Place = Pick<ApiComponent, 'group' | 'title'>;

const FEATURE_TAG = 'not-a-component';
const NO_PROPS: ApiProps = { shared: [], forms: [], native: [] };

const isPascal = (name: string) => /^[A-Z]\w*[a-z]/.test(name);
const unique = <T>(items: Iterable<T>) => [...new Set(items)];

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isAsExpression(node) ||
  ts.isSatisfiesExpression(node) ||
  ts.isParenthesizedExpression(node) ||
  ts.isNonNullExpression(node)
    ? unwrap(node.expression)
    : node;

const printer = ts.createPrinter({ removeComments: true });
const textOf = (node: ts.Node) =>
  printer
    .printNode(ts.EmitHint.Unspecified, node, node.getSourceFile())
    .replace(/\s+/g, ' ')
    .trim();

const ELEMENTS: Record<string, string> = {
  Anchor: 'a',
  Heading: 'h2',
  Image: 'img',
  Paragraph: 'p',
};

export const readApi = (
  program: ts.Program,
  { root, entries }: { root: string; entries: Record<string, string> }
): ApiComponent[] => {
  const checker = program.getTypeChecker();
  const packages = `${root}packages/`;
  const isOurs = (node: ts.Node | undefined): node is ts.Node => {
    const file = node?.getSourceFile().fileName ?? '';
    return file.startsWith(packages) && !file.includes('/node_modules/');
  };
  const original = (symbol: ts.Symbol) =>
    symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const symbolAt = (node: ts.Node) => {
    const symbol = checker.getSymbolAtLocation(node);
    return symbol && original(symbol);
  };
  const docOf = (symbol: ts.Symbol | undefined) =>
    ts.displayPartsToString(symbol?.getDocumentationComment(checker)).trim();

  /** The type or interface a reference names, when one of the packages declares it. */
  const ourType = (node: ts.TypeReferenceNode | ts.ExpressionWithTypeArguments) => {
    const symbol = symbolAt(ts.isTypeReferenceNode(node) ? node.typeName : node.expression);
    const declaration = symbol?.declarations?.find(
      (d) => ts.isTypeAliasDeclaration(d) || ts.isInterfaceDeclaration(d)
    );
    return symbol && isOurs(declaration) ? { symbol, declaration } : undefined;
  };

  // ── Types ──

  /** The values of a type made of literals only, in the order the source writes them. */
  const valuesOf = (nodes: ts.TypeNode[]): string[] | undefined => {
    const values = new Set<string>();
    for (const node of nodes) {
      const type = checker.getTypeFromTypeNode(node);
      for (const member of type.isUnion() ? type.types : [type]) {
        if (member.isStringLiteral()) values.add(`'${member.value}'`);
        else if (member.isNumberLiteral()) values.add(String(member.value));
        else if (member.flags & (ts.TypeFlags.BooleanLiteral | ts.TypeFlags.Null))
          values.add(checker.typeToString(member));
        else if (!(member.flags & ts.TypeFlags.Undefined)) return undefined;
      }
    }
    if (values.has('true') && values.has('false')) {
      values.delete('true');
      values.delete('false');
      values.add('boolean');
    }
    const written: string[] = [];
    const seen = new Set<ts.Symbol>();
    const visit = (node: ts.Node) => {
      if (node.kind === ts.SyntaxKind.BooleanKeyword) written.push('boolean');
      else if (ts.isLiteralTypeNode(node))
        written.push(
          ts.isStringLiteral(node.literal) ? `'${node.literal.text}'` : node.literal.getText()
        );
      else if (ts.isTypeReferenceNode(node)) {
        const found = ourType(node);
        if (found && !seen.has(found.symbol)) {
          seen.add(found.symbol);
          visit(found.declaration);
        }
      }
      ts.forEachChild(node, visit);
    };
    nodes.forEach(visit);
    const ordered = unique(written).filter((value) => values.has(value));
    return [...ordered, ...[...values].filter((value) => !ordered.includes(value)).sort()];
  };

  const withoutUndefined = (node: ts.TypeNode): ts.TypeNode[] =>
    ts.isUnionTypeNode(node)
      ? node.types.filter((type) => type.kind !== ts.SyntaxKind.UndefinedKeyword)
      : [node];

  const typeText = (nodes: ts.TypeNode[]): ApiTypeText => {
    const values = valuesOf(nodes);
    return values?.length && !(values.length === 1 && values[0] === 'boolean')
      ? { values }
      : { code: nodes.map(textOf).join(' | ') };
  };

  /** The types of the packages a type names, unless its values are written in its place. */
  const citedBy = (nodes: ts.TypeNode[]): ts.Symbol[] => {
    if (valuesOf(nodes)) return [];
    const cited = new Set<ts.Symbol>();
    const visit = (node: ts.Node) => {
      if (ts.isTypeReferenceNode(node) || ts.isExpressionWithTypeArguments(node)) {
        const found = ourType(node);
        if (found) cited.add(found.symbol);
      }
      ts.forEachChild(node, visit);
    };
    nodes.forEach(visit);
    return [...cited];
  };

  // ── Defaults ──

  /** A default as an app would write it: a literal, or the value of a constant. */
  const valueText = (expression: ts.Expression, depth = 0): string | undefined => {
    const node = unwrap(expression);
    if (depth > 4) return undefined;
    if (ts.isStringLiteralLike(node)) return `'${node.text}'`;
    if (
      ts.isNumericLiteral(node) ||
      ts.isPrefixUnaryExpression(node) ||
      node.kind === ts.SyntaxKind.TrueKeyword ||
      node.kind === ts.SyntaxKind.FalseKeyword ||
      node.kind === ts.SyntaxKind.NullKeyword
    )
      return node.getText();
    if (ts.isArrayLiteralExpression(node)) {
      const items = node.elements.map((item) => valueText(item, depth + 1));
      return items.includes(undefined) ? undefined : `[${items.join(', ')}]`;
    }
    if (ts.isObjectLiteralExpression(node)) {
      const members = node.properties.map((property) => {
        const value =
          ts.isPropertyAssignment(property) && valueText(property.initializer, depth + 1);
        return value ? `${property.name!.getText()}: ${value}` : undefined;
      });
      if (members.includes(undefined)) return undefined;
      return members.length ? `{ ${members.join(', ')} }` : '{}';
    }
    if (ts.isElementAccessExpression(node) && ts.isNumericLiteral(node.argumentExpression)) {
      const list = constantOf(node.expression);
      const item =
        list && ts.isArrayLiteralExpression(list)
          ? list.elements[Number(node.argumentExpression.text)]
          : undefined;
      return item && valueText(item, depth + 1);
    }
    if (ts.isIdentifier(node)) {
      const constant = constantOf(node);
      if (constant) {
        const text = valueText(constant, depth + 1);
        // One an app can import says more than a long list.
        return text && text.length > 80 && exported.has(symbolAt(node)!) ? node.text : text;
      }
      // An icon, `String`, `Infinity`: a name the reader knows.
      const declaration = symbolAt(node)?.declarations?.[0];
      return isOurs(declaration) ? undefined : node.text;
    }
    return undefined;
  };

  const constantOf = (node: ts.Expression) => {
    const declaration = symbolAt(node)?.valueDeclaration;
    return isOurs(declaration) && ts.isVariableDeclaration(declaration) && declaration.initializer
      ? unwrap(declaration.initializer)
      : undefined;
  };

  /**
   * The props a component takes apart, with their defaults: in its parameter, from `props` in its
   * body, or in the components it hands them all to (`<Ring {...props} />`). When those differ on a
   * default, there is none to give.
   */
  const handledBy = (
    declaration: ts.SignatureDeclaration | undefined,
    depth = 0
  ): Map<string, string | undefined> => {
    const handled = new Map<string, string | undefined>();
    const read = (pattern: ts.BindingName) => {
      if (!ts.isObjectBindingPattern(pattern)) return;
      for (const element of pattern.elements) {
        if (element.dotDotDotToken) continue;
        const name = (element.propertyName ?? element.name) as ts.Identifier | ts.StringLiteral;
        handled.set(name.text, element.initializer && valueText(element.initializer));
      }
    };
    const parameter = declaration?.parameters[0];
    if (!parameter) return handled;
    read(parameter.name);
    const body = (declaration as ts.FunctionLikeDeclaration).body;
    if (!ts.isIdentifier(parameter.name) || !body) return handled;
    const props = parameter.name.text;
    const isProps = (node: ts.Expression | undefined) =>
      !!node && ts.isIdentifier(node) && node.text === props;
    if (ts.isBlock(body))
      for (const statement of body.statements)
        if (ts.isVariableStatement(statement))
          for (const { name, initializer } of statement.declarationList.declarations)
            if (isProps(initializer)) read(name);
    const targets: ReturnType<typeof handledBy>[] = [];
    const visit = (node: ts.Node) => {
      if (
        (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
        node.attributes.properties.some((p) => ts.isJsxSpreadAttribute(p) && isProps(p.expression))
      ) {
        const target = symbolAt(node.tagName);
        const [signature] = target ? checker.getTypeOfSymbol(target).getCallSignatures() : [];
        const inner = signature?.getDeclaration() as ts.SignatureDeclaration | undefined;
        if (isOurs(inner) && depth < 3) targets.push(handledBy(inner, depth + 1));
      }
      ts.forEachChild(node, visit);
    };
    visit(body);
    for (const name of new Set(targets.flatMap((target) => [...target.keys()]))) {
      if (handled.has(name)) continue;
      const defaults = targets.filter((target) => target.has(name)).map((t) => t.get(name));
      handled.set(name, new Set(defaults).size === 1 ? defaults[0] : undefined);
    }
    return handled;
  };

  // ── Classes ──

  /**
   * Whether a component adds its `className` to its outermost element whatever it renders. False when
   * the code doesn't show it: the class goes to an inner element, or to the root in some cases only.
   */
  const classOnRoot = (component: ts.SignatureDeclaration | undefined, depth = 0): boolean => {
    const { body } = (component ?? {}) as ts.FunctionLikeDeclaration;
    const props = component?.parameters[0]?.name;
    if (!body || !props || depth > 3) return false;
    /** The pattern that takes the props apart, or the name they keep. */
    const isProps = (node: ts.Node | undefined): boolean =>
      node === props ||
      (!!node &&
        ts.isIdentifier(node) &&
        ts.isIdentifier(props) &&
        symbolAt(node) === symbolAt(props));
    const bindingOf = (node: ts.Identifier) => {
      const declaration = symbolAt(node)?.valueDeclaration;
      if (!declaration || !ts.isBindingElement(declaration)) return undefined;
      const { parent } = declaration.parent;
      const ofProps =
        declaration.parent === props ||
        (ts.isVariableDeclaration(parent) && isProps(parent.initializer));
      return ofProps ? declaration : undefined;
    };
    const propNameOf = ({ propertyName, name }: ts.BindingElement) =>
      (propertyName ?? name).getText();
    const localOf = (node: ts.Identifier) => {
      const declaration = symbolAt(node)?.valueDeclaration;
      return declaration && ts.isVariableDeclaration(declaration)
        ? declaration.initializer
        : undefined;
    };
    /** Whether a class text always holds the `className` of the component. */
    const holdsClass = (expression: ts.Expression): boolean => {
      const node = unwrap(expression);
      if (ts.isIdentifier(node)) {
        const binding = bindingOf(node);
        if (binding) return propNameOf(binding) === 'className';
        const local = localOf(node);
        return !!local && holdsClass(local);
      }
      if (ts.isPropertyAccessExpression(node))
        return node.name.text === 'className' && isProps(node.expression);
      if (ts.isCallExpression(node))
        return node.expression.getText() === 'clsx' && node.arguments.some(holdsClass);
      if (ts.isConditionalExpression(node))
        return holdsClass(node.whenTrue) && holdsClass(node.whenFalse);
      // `${className ?? ''}`; any other fallback is a class the prop replaces.
      if (ts.isBinaryExpression(node))
        return node.right.getText() === "''" && holdsClass(node.left);
      return (
        ts.isTemplateExpression(node) && node.templateSpans.some((s) => holdsClass(s.expression))
      );
    };
    /** `{...props}`, or what is left of them when the component keeps no `className`. */
    const spreadsClass = (node: ts.Expression) => {
      if (isProps(node)) return true;
      const rest = ts.isIdentifier(node) ? bindingOf(node) : undefined;
      return (
        !!rest?.dotDotDotToken &&
        !rest.parent.elements.some((e) => ts.isBindingElement(e) && propNameOf(e) === 'className')
      );
    };
    const takesClass = ({ tagName, attributes }: ts.JsxOpeningLikeElement) => {
      const given = [...attributes.properties]
        .reverse()
        .find((p) => ts.isJsxSpreadAttribute(p) || p.name.getText() === 'className');
      const holds =
        !!given &&
        (ts.isJsxSpreadAttribute(given)
          ? spreadsClass(given.expression)
          : !!given.initializer &&
            ts.isJsxExpression(given.initializer) &&
            !!given.initializer.expression &&
            holdsClass(given.initializer.expression));
      if (!holds) return false;
      const type = checker.getTypeAtLocation(tagName);
      const isElement = (t: ts.Type): boolean =>
        t.isUnion() ? t.types.every(isElement) : t.isStringLiteral();
      if (ts.isIdentifier(tagName) && /^[a-z]/.test(tagName.text)) return true;
      if (isElement(type)) return true;
      const target = type.getCallSignatures()[0]?.getDeclaration() as
        ts.SignatureDeclaration | undefined;
      return isOurs(target) && classOnRoot(target, depth + 1);
    };
    const isContext = (tag: ts.JsxTagNameExpression) =>
      tag.getText().endsWith('.Provider') ||
      !!checker.getTypeAtLocation(tag).getProperty('Provider');
    const rendersOnRoot = (expression: ts.Expression): boolean => {
      const node = unwrap(expression);
      if (node.kind === ts.SyntaxKind.NullKeyword) return true;
      if (ts.isConditionalExpression(node))
        return rendersOnRoot(node.whenTrue) && rendersOnRoot(node.whenFalse);
      if (ts.isJsxSelfClosingElement(node)) return takesClass(node);
      if (ts.isJsxElement(node)) {
        if (!isContext(node.openingElement.tagName)) return takesClass(node.openingElement);
        const children = node.children.filter(
          (child) => !(ts.isJsxText(child) && child.containsOnlyTriviaWhiteSpaces)
        );
        const [child] = children;
        if (children.length !== 1 || ts.isJsxText(child) || ts.isJsxFragment(child)) return false;
        return ts.isJsxExpression(child)
          ? !!child.expression && rendersOnRoot(child.expression)
          : rendersOnRoot(child);
      }
      const local = ts.isIdentifier(node) && !bindingOf(node) ? localOf(node) : undefined;
      return !!local && rendersOnRoot(local);
    };
    const returned: ts.Expression[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isReturnStatement(node) && node.expression) returned.push(node.expression);
      if (!ts.isFunctionLike(node)) ts.forEachChild(node, visit);
    };
    if (ts.isBlock(body)) visit(body);
    else returned.push(body);
    return (
      returned.some((node) => unwrap(node).kind !== ts.SyntaxKind.NullKeyword) &&
      returned.every(rendersOnRoot)
    );
  };

  // ── Props ──

  /**
   * What a props type is built on besides the members the packages declare: the native elements and
   * the components of a library, with the props an `Omit` takes away, and the names a `Pick` keeps.
   */
  const basesOf = (node: ts.TypeNode | undefined) => {
    const native: ApiNative[] = [];
    const picked = new Set<string>();
    const keys = (type: ts.TypeNode | undefined) =>
      type ? (valuesOf([type]) ?? []).map((key) => key.replace(/^'|'$/g, '')) : [];
    const visit = (type: ts.TypeNode, except: string[]) => {
      if (ts.isParenthesizedTypeNode(type)) visit(type.type, except);
      else if (ts.isTypeLiteralNode(type)) {
        const isData = (member: ts.TypeElement) =>
          ts.isIndexSignatureDeclaration(member) &&
          !!member.parameters[0].type?.getText().startsWith('`data-');
        if (type.members.some(isData)) native.push({ of: 'data-*', except: [] });
      } else if (ts.isIntersectionTypeNode(type) || ts.isUnionTypeNode(type))
        type.types.forEach((member) => visit(member, except));
      else if (ts.isTypeReferenceNode(type) || ts.isExpressionWithTypeArguments(type)) {
        const name = ts.isTypeReferenceNode(type) ? type.typeName : type.expression;
        const [first, second] = type.typeArguments ?? [];
        const found = ourType(type);
        if (found) {
          if (ts.isTypeAliasDeclaration(found.declaration)) visit(found.declaration.type, except);
          else if (ts.isInterfaceDeclaration(found.declaration))
            found.declaration.heritageClauses?.forEach((clause) =>
              clause.types.forEach((parent) => visit(parent, except))
            );
          return;
        }
        const text = name.getText();
        if (text === 'Omit' && first) visit(first, [...except, ...keys(second)]);
        else if (text === 'Pick') keys(second).forEach((key) => picked.add(key));
        else if (['Partial', 'Required', 'Readonly', 'PropsWithChildren'].includes(text) && first)
          visit(first, except);
        else if (
          text !== 'Record' &&
          !((symbolAt(name)?.flags ?? 0) & ts.SymbolFlags.TypeParameter)
        ) {
          const taken = checker.getTypeFromTypeNode(type);
          native.push({
            ...nativeOf(name, text, first),
            except: unique(except).filter((key) => taken.getProperty(key)),
          });
        }
      }
    };
    if (node) visit(node, []);
    return { native, picked };
  };

  /** The element whose attributes a React type holds, else the component of a library. */
  const nativeOf = (name: ts.Node, text: string, argument: ts.TypeNode | undefined) => {
    if (argument && ts.isLiteralTypeNode(argument) && ts.isStringLiteral(argument.literal))
      return { of: argument.literal.text };
    if (/HTMLAttributes$/.test(text) && argument) {
      const element = /^HTML(\w*)Element$/.exec(argument.getText())?.[1] ?? '';
      return { of: element ? (ELEMENTS[element] ?? element.toLowerCase()) : '*' };
    }
    // `ComponentProps<typeof RadixAccordion.Item>`, or a type of its own: `DayPickerProps`.
    const queried = argument && ts.isTypeQueryNode(argument) ? argument.exprName : name;
    let left: ts.Node = queried;
    while (ts.isQualifiedName(left)) left = left.left;
    let importing: ts.Node | undefined = checker.getSymbolAtLocation(left)?.declarations?.[0];
    while (importing && !ts.isImportDeclaration(importing)) importing = importing.parent;
    return {
      of: queried
        .getText()
        .replace(/^Radix/, '')
        .replace(/Props$/, ''),
      from: importing && (importing.moduleSpecifier as ts.StringLiteral).text,
    };
  };

  /**
   * The default a comment gives, for one the code does not show: "Default `md`.", "`md` (default)",
   * "Default off.", "Default: 99."
   */
  const documentedDefault = (description: string, type: ApiTypeText) => {
    const values = 'values' in type ? type.values : [];
    const marked = [...description.matchAll(/`([^`]+)` \(default\b/g)]
      .map(([, value]) => value)
      .find((value) => values.includes(`'${value}'`) || values.includes(value));
    const written = /\bDefaults?:?(?:\s+to)?\s+`([^`]+)`(?!')/.exec(description)?.[1];
    const value = (written ?? marked)?.replace(/\s+/g, ' ');
    if (value) return values.includes(`'${value}'`) ? `'${value}'` : value;
    if ('code' in type && type.code === 'boolean')
      return { off: 'false', on: 'true' }[/\bDefault\s+(off|on)\b/.exec(description)?.[1] ?? ''];
    if ('code' in type && type.code === 'number')
      return /\bDefaults?:?(?:\s+to)?\s+(-?\d+(?:\.\d+)?)(?= *(?:px)?[.,;)]|$)/.exec(
        description
      )?.[1];
    return undefined;
  };

  const declarationOf = (symbol: ts.Symbol) =>
    symbol.declarations?.find(isOurs) ?? symbol.declarations?.[0];

  const typeNodesOf = (declaration: ts.Declaration | undefined) =>
    declaration && ts.isPropertySignature(declaration) && declaration.type
      ? withoutUndefined(declaration.type)
      : [];

  /** `T` in the declaration of a native prop means nothing to a reader. */
  const namesTypeParameter = (nodes: ts.TypeNode[]) => {
    let found = false;
    const visit = (node: ts.Node) => {
      if (ts.isTypeReferenceNode(node))
        found ||= !!((symbolAt(node.typeName)?.flags ?? 0) & ts.SymbolFlags.TypeParameter);
      ts.forEachChild(node, visit);
    };
    nodes.forEach(visit);
    return found;
  };

  type Tell = (symbol: ts.Symbol) => ApiTold | undefined;

  const lineOf = (declaration: ts.Declaration) => {
    const file = declaration.getSourceFile();
    const { line } = file.getLineAndCharacterOfPosition(declaration.getStart());
    return `${file.fileName.replace(root, '')}:${line + 1}`;
  };

  const propOf = (
    symbol: ts.Symbol,
    defaults: Map<string, string | undefined>,
    tell?: Tell
  ): ApiProp => {
    const declaration = declarationOf(symbol);
    const nodes = typeNodesOf(declaration);
    const readable = nodes.length > 0 && (isOurs(declaration) || !namesTypeParameter(nodes));
    const own = isOurs(declaration);
    // A native prop is documented where it comes from.
    const description = own
      ? docOf(ts.isPropertySignature(declaration) ? symbolAt(declaration.name) : symbol)
      : '';
    const type: ApiTypeText = readable
      ? typeText(nodes)
      : {
          code: checker
            .typeToString(
              checker.getTypeOfSymbol(symbol),
              undefined,
              ts.TypeFormatFlags.NoTruncation
            )
            .replace(/ \| undefined$/, ''),
        };
    const told = own && !description ? tell?.(symbol) : undefined;
    return {
      name: symbol.name,
      required: !(symbol.flags & ts.SymbolFlags.Optional),
      type,
      default: defaults.get(symbol.name) ?? documentedDefault(description, type),
      fromComment: !defaults.get(symbol.name),
      description,
      told,
      undescribed: own && !description && !told ? lineOf(declaration) : undefined,
    };
  };

  const readProps = (
    type: ts.Type,
    node: ts.TypeNode | undefined,
    handled: Map<string, string | undefined>,
    tell?: Tell
  ): { props: ApiProps; symbols: ts.Symbol[] } => {
    const { native, picked } = basesOf(node);
    const isListed = (symbol: ts.Symbol) =>
      !symbol.name.startsWith('__') &&
      // A key of a `Record` is declared nowhere.
      (!symbol.declarations?.length ||
        symbol.declarations.some(isOurs) ||
        handled.has(symbol.name) ||
        picked.has(symbol.name));
    const isGiven = (symbol: ts.Symbol) =>
      !(
        checker.getTypeOfSymbol(symbol).flags &
        (ts.TypeFlags.Undefined | ts.TypeFlags.Never | ts.TypeFlags.Void)
      );

    // One list per member of a union, without the props the member forbids.
    const members = (type.isUnion() ? type.types : [type]).map(
      (member) =>
        new Map(
          checker
            .getPropertiesOfType(member)
            .filter((symbol) => isListed(symbol) && isGiven(symbol))
            .map((symbol) => [symbol.name, symbol])
        )
    );
    const isShared = (symbol: ts.Symbol) =>
      members.every((member) => {
        const other = member.get(symbol.name);
        return !!other && declarationOf(other) === declarationOf(symbol);
      });
    // The component's own props, then the native ones it handles.
    const ownFirst = (symbols: ts.Symbol[]) => [
      ...symbols.filter((symbol) => isOurs(declarationOf(symbol))),
      ...symbols.filter((symbol) => !isOurs(declarationOf(symbol))),
    ];
    const shared = ownFirst([...members[0].values()].filter(isShared));
    const lists = members
      .map((member) => ownFirst([...member.values()].filter((symbol) => !isShared(symbol))))
      .filter(
        (list, index, all) =>
          all.findIndex(
            (other) =>
              other.length === list.length &&
              other.every((symbol, i) => declarationOf(symbol) === declarationOf(list[i]))
          ) === index
      );
    const props = lists.map((list) => list.map((symbol) => propOf(symbol, handled, tell)));
    const forms = lists.length > 1 ? props.map((list, index) => formOf(list, index, props)) : [];
    const names = new Set([...shared, ...lists.flat()].map((symbol) => symbol.name));
    return {
      props: {
        shared: shared.map((symbol) => propOf(symbol, handled, tell)),
        forms,
        native: native
          .map((base) => ({ ...base, except: base.except.filter((name) => !names.has(name)) }))
          .filter(({ of }, index, all) => all.findIndex((other) => other.of === of) === index),
      },
      symbols: [...shared, ...lists.flat()],
    };
  };

  /** What picks a set of props: a literal it asks for, else the props it alone requires. */
  const formOf = (props: ApiProp[], index: number, all: ApiProp[][]) => {
    const pickersOf = (list: ApiProp[]) => {
      const others = all.filter((other) => other !== list).flat();
      const required = list.filter((prop) => prop.required);
      const literal = required.filter(
        ({ name, type }) =>
          'values' in type &&
          type.values.length === 1 &&
          others.some((other) => other.name === name)
      );
      if (literal.length)
        return literal.map(({ name, type }) => ({
          name,
          value: 'values' in type ? type.values[0] : undefined,
        }));
      return required
        .filter(({ name }) => !others.some((other) => other.name === name && other.required))
        .map(({ name }) => ({ name }));
    };
    const own = pickersOf(all[index]);
    return {
      with: own,
      without: own.length
        ? []
        : unique(
            all
              .filter((_, other) => other !== index)
              .flatMap((list) => pickersOf(list))
              .map(({ name }) => name)
          ),
      props,
    };
  };

  // ── Components ──

  /** The keys of the labels a component reads in its own code: `useLabels('breadcrumb', …)`. */
  const labelKeysOf = (component: ts.SignatureDeclaration | undefined) => {
    const keys = new Set<string>();
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && /^use(Chart)?Labels$/.test(node.expression.getText())) {
        const [key] = node.arguments;
        if (key && ts.isStringLiteral(key)) keys.add(key.text);
      }
      ts.forEachChild(node, visit);
    };
    if (component) visit(component);
    return keys;
  };

  const partOf = (name: string, symbol: ts.Symbol) => {
    const [signature] = checker.getTypeOfSymbol(symbol).getCallSignatures();
    const declaration = signature.getDeclaration() as ts.SignatureDeclaration | undefined;
    const variable = declaration?.parent;
    const inner =
      variable && ts.isVariableDeclaration(variable) ? symbolAt(variable.name) : undefined;
    const documented = [symbol, inner].find((candidate) => docOf(candidate));
    const [parameter] = signature.getParameters();
    let read: ReturnType<typeof readProps> = { props: NO_PROPS, symbols: [] };
    const node = declaration?.parameters[0]?.type;
    if (parameter) {
      const type = checker.getTypeOfSymbol(parameter);
      if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))
        throw new Error(`docs/api: ${name}: can't read its props, their type is not known`);
      read = readProps(type, node, handledBy(declaration), ({ name }) =>
        name === 'className' && classOnRoot(declaration) ? { onRoot: true } : undefined
      );
      const { shared, forms, native } = read.props;
      if (!shared.length && !forms.length && !native.length)
        throw new Error(`docs/api: ${name}: can't read its props, none found in its type`);
    }
    const part: ApiPart = {
      name,
      description: docOf(documented),
      examples: (documented?.getJsDocTags(checker) ?? [])
        .filter((tag) => tag.name === 'example')
        .map((tag) => ts.displayPartsToString(tag.text).trim()),
      props: read.props,
    };
    const props = node && ts.isTypeReferenceNode(node) ? ourType(node)?.symbol : undefined;
    return {
      part,
      props,
      labelKeys: labelKeysOf(declaration),
      cited: read.symbols.flatMap((s) => citedBy(typeNodesOf(declarationOf(s)))),
    };
  };

  // ── Storybook pages ──

  const pages = new Map<ts.Symbol, Page[]>();
  for (const file of program.getSourceFiles()) {
    if (!file.fileName.endsWith('.stories.tsx') || file.fileName.includes('/node_modules/'))
      continue;
    for (const statement of file.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const { name, initializer } of statement.declarationList.declarations) {
        const meta = initializer && unwrap(initializer);
        if (name.getText() !== 'meta' || !meta || !ts.isObjectLiteralExpression(meta)) continue;
        const field = (key: string) => {
          const property = meta.properties.find((p) => p.name?.getText() === key);
          return property && ts.isPropertyAssignment(property)
            ? unwrap(property.initializer)
            : undefined;
        };
        const title = field('title');
        if (!title || !ts.isStringLiteral(title)) continue;
        const page = {
          title: title.text,
          group: title.text.split('/')[0],
          feature: !!field('tags')?.getText().includes(FEATURE_TAG),
          docs: !!field('tags')?.getText().includes("'autodocs'"),
        };
        const add = (node: ts.Node, main: boolean) => {
          const symbol = ts.isShorthandPropertyAssignment(node)
            ? checker.getShorthandAssignmentValueSymbol(node)
            : checker.getSymbolAtLocation(node);
          if (!symbol) return;
          const component = original(symbol);
          pages.set(component, [...(pages.get(component) ?? []), { ...page, main }]);
        };
        const component = field('component');
        if (component) add(component, true);
        const subcomponents = field('subcomponents');
        if (subcomponents && ts.isObjectLiteralExpression(subcomponents))
          for (const property of subcomponents.properties)
            add(ts.isPropertyAssignment(property) ? unwrap(property.initializer) : property, false);
      }
    }
  }
  /** The page about the component itself, before the pages about one of its features. */
  const pageOf = (symbol: ts.Symbol): Page | undefined =>
    [...(pages.get(symbol) ?? [])].sort(
      (a, b) =>
        Number(a.feature) - Number(b.feature) ||
        Number(b.main) - Number(a.main) ||
        (a.title < b.title ? -1 : 1)
    )[0];

  const exported = new Set<ts.Symbol>();
  const found: { name: string; from: string; symbol: ts.Symbol; file: string }[] = [];
  for (const [from, entry] of Object.entries(entries)) {
    const module = program.getSourceFile(entry);
    const symbol = module && checker.getSymbolAtLocation(module);
    if (!symbol) throw new Error(`docs/api: ${from}: no exports in ${entry}`);
    for (const item of checker.getExportsOfModule(symbol)) {
      const target = original(item);
      exported.add(target);
      if (!isPascal(item.name) || !(target.flags & ts.SymbolFlags.Value)) continue;
      if (!checker.getTypeOfSymbol(target).getCallSignatures().length)
        throw new Error(`docs/api: ${item.name}: exported like a component, and not a function`);
      if (found.some((other) => other.symbol === target)) continue;
      const file = target.declarations![0].getSourceFile().fileName;
      found.push({ name: item.name, from, symbol: target, file });
    }
  }
  const folderOf = (file: string) => file.slice(0, file.lastIndexOf('/'));
  const placeOn = ({ group, title, docs }: Page): Place => ({
    group,
    title: docs ? title : undefined,
  });
  /** A component no page is about goes with the ones of its file, else of its folder. */
  const placeOf = ({ name, symbol, file }: (typeof found)[number]): Place => {
    const near = (match: (other: (typeof found)[number]) => boolean) =>
      found.filter(match).flatMap((other) => pageOf(other.symbol) ?? []);
    const [page] = [
      ...near((other) => other.symbol === symbol),
      ...near((other) => other.file === file),
      // `CodeBlock` of `/code` is the one of the root entry with more to it: one page is about both.
      ...near((other) => other.name === name),
    ];
    if (page) return placeOn(page);
    const groups = unique(
      near((other) => folderOf(other.file) === folderOf(file)).map(({ group }) => group)
    );
    if (groups.length === 1) return { group: groups[0] };
    throw new Error(
      `docs/api: ${name}: no Storybook group. Give it a story, or list it in the ` +
        '`subcomponents` of the page it belongs to.'
    );
  };

  const order = (a: string, b: string) => (a === b ? 0 : a < b ? -1 : 1);
  const components = found
    .map((item) => {
      const type = checker.getTypeOfSymbol(item.symbol);
      const main = partOf(item.name, item.symbol);
      const parts = type
        .getProperties()
        .filter(
          (part) =>
            isPascal(part.name) && checker.getTypeOfSymbol(part).getCallSignatures().length > 0
        )
        .map((part) => partOf(`${item.name}.${part.name}`, part));
      const twice = found.findIndex(({ name }) => name === item.name) !== found.indexOf(item);
      const heading = twice ? `${item.name} (${item.from})` : item.name;
      return { ...item, ...placeOf(item), heading, main, parts };
    })
    .sort((a, b) => order(a.group, b.group) || order(a.heading, b.heading));

  // ── The types the props name ──

  // A component's own props are its table: a type that names them links there.
  const owners = new Map<ts.Symbol, (typeof components)[number]>();
  for (const component of components)
    if (component.main.props) owners.set(component.main.props, component);

  /** The English of a labels type, from the constant its file declares with that type. */
  const englishOf = (labels: ts.Symbol) => {
    const english = new Map<string, string | undefined>();
    const read = (node: ts.Expression | undefined) => {
      if (!node || !ts.isObjectLiteralExpression(node)) return;
      for (const property of node.properties) {
        if (ts.isSpreadAssignment(property)) read(constantOf(property.expression));
        else if (ts.isPropertyAssignment(property)) {
          const name = property.name as ts.Identifier | ts.StringLiteral;
          english.set(name.text, valueText(property.initializer));
        }
      }
    };
    for (const statement of labels.declarations![0].getSourceFile().statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const { type, initializer } of statement.declarationList.declarations)
        if (type && initializer && ts.isTypeReferenceNode(type) && ourType(type)?.symbol === labels)
          read(unwrap(initializer));
    }
    return english;
  };

  /** A key of the labels an app gives (`breadcrumb: BreadcrumbLabels`): who takes or reads them. */
  const textsOf: Tell = (key) => {
    const [node, ...others] = typeNodesOf(declarationOf(key));
    const labels = node && ts.isTypeReferenceNode(node) && !others.length && ourType(node)?.symbol;
    if (!labels || !labels.name.endsWith('Labels')) return undefined;
    const takers = components.filter(({ main, parts }) =>
      [main, ...parts].some(
        ({ cited, labelKeys }) => cited.includes(labels) || labelKeys.has(key.name)
      )
    );
    return takers.length
      ? { textsOf: takers.map(({ heading, group }) => ({ component: heading, group })) }
      : undefined;
  };

  const readType = (symbol: ts.Symbol): { type: ApiType; cited: ts.Symbol[] } => {
    const declaration = symbol.declarations!.find(
      (d) => ts.isTypeAliasDeclaration(d) || ts.isInterfaceDeclaration(d)
    ) as ts.TypeAliasDeclaration | ts.InterfaceDeclaration;
    const base = { name: symbol.name, description: docOf(symbol) };
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    const node = ts.isTypeAliasDeclaration(declaration) ? declaration.type : undefined;
    const values = node && valuesOf([node]);
    if (values)
      return { type: { ...base, code: `type ${symbol.name} = ${values.join(' | ')};` }, cited: [] };
    // `Partial<GridLabels>`: the type it names has the table.
    const isAlias = node && ts.isTypeReferenceNode(node) && citedBy([node]).length > 0;
    const isRecord =
      !isAlias &&
      (type.flags & ts.TypeFlags.Object || type.isIntersection()) &&
      !type.getCallSignatures().length &&
      !checker.isArrayType(type) &&
      !checker.isTupleType(type) &&
      !type.getStringIndexType();
    if (isRecord) {
      const isLabels = symbol.name.endsWith('Labels');
      const { props, symbols } = readProps(
        type,
        node,
        isLabels ? englishOf(symbol) : new Map(),
        textsOf
      );
      // Labels are given as a `Partial`: an app translates the ones it shows.
      const members = isLabels
        ? { ...props, shared: props.shared.map((label) => ({ ...label, required: false })) }
        : props;
      if (props.shared.length)
        return {
          type: { ...base, members },
          cited: symbols.flatMap((s) => citedBy(typeNodesOf(declarationOf(s)))),
        };
    }
    return {
      type: { ...base, code: declaration.getText().replace(/^export /, '') },
      cited: node ? citedBy([node]) : [],
    };
  };
  const types = new Map<ts.Symbol, ReturnType<typeof readType>>();
  /** Every type `start` leads to, through the members of the types it names. */
  const reach = (start: ts.Symbol[]) => {
    const reached = new Set<ts.Symbol>();
    const queue = [...start];
    for (let symbol = queue.shift(); symbol; symbol = queue.shift()) {
      if (reached.has(symbol)) continue;
      reached.add(symbol);
      if (owners.has(symbol)) continue;
      if (!types.has(symbol)) types.set(symbol, readType(symbol));
      queue.push(...types.get(symbol)!.cited);
    }
    return [...reached];
  };
  const reached = new Map(
    components.map((component) => [
      component,
      reach([component.main, ...component.parts].flatMap((part) => part.cited)),
    ])
  );
  const internal = [...types.keys()].filter((symbol) => !exported.has(symbol));
  if (internal.length)
    throw new Error(
      `docs/api: ${internal.map(({ name }) => name).join(', ')}: named by a public prop and not ` +
        'exported. Export it from the index of its folder, or write the type in its place.'
    );
  /** Where a type is described: with the component of its file, else of its folder, else the first. */
  const homes = new Map<ts.Symbol, (typeof components)[number]>();
  for (const symbol of types.keys()) {
    const file = symbol.declarations![0].getSourceFile().fileName;
    const users = components.filter((component) => reached.get(component)!.includes(symbol));
    homes.set(
      symbol,
      users.find((user) => user.file === file) ??
        users.find((user) => folderOf(user.file) === folderOf(file)) ??
        users[0]
    );
  }

  return components.map((component) => {
    const { name, from, heading, group, title, main, parts } = component;
    const mine = reached.get(component)!;
    return {
      ...main.part,
      name,
      from,
      heading,
      group,
      title,
      parts: parts.map(({ part }) => part),
      types: mine
        .filter((symbol) => homes.get(symbol) === component)
        .map((symbol) => types.get(symbol)!.type),
      cites: unique([main, ...parts].flatMap((part) => part.cited)).flatMap((symbol) => {
        const owner = owners.get(symbol);
        if (owner)
          return owner === component
            ? []
            : [{ name: owner.name, component: owner.heading, group: owner.group }];
        const home = homes.get(symbol)!;
        return home === component ? [] : [{ name: symbol.name, group: home.group }];
      }),
    };
  });
};

/** The entries of a package that hold code, from its `exports`: `./code` is `src/code/index.ts`. */
const entriesOf = (root: string, name: string) => {
  const folder = `${root}packages/${name}/`;
  const manifest = JSON.parse(readFileSync(`${folder}package.json`, 'utf8')) as {
    name: string;
    exports: Record<string, unknown>;
  };
  return Object.entries(manifest.exports)
    .filter(([, target]) => typeof target === 'object')
    .map(([path]) => [
      `${manifest.name}${path.slice(1)}`,
      `${folder}src/${path === '.' ? '' : path.slice(2) + '/'}index.ts`,
    ]);
};

/** Our props that neither a comment nor the code describes, once each, with where to write one. */
export const undescribedProps = (components: ApiComponent[]): string[] => {
  const places = new Map<string, string>();
  const add = (owner: string, { shared, forms }: ApiProps) => {
    for (const { name, undescribed } of [...shared, ...forms.flatMap((form) => form.props)])
      if (undescribed && !places.has(undescribed)) places.set(undescribed, `${owner}.${name}`);
  };
  for (const { name, props, parts, types } of components) {
    add(name, props);
    for (const part of parts) add(part.name, part.props);
    for (const type of types) if (type.members) add(type.name, type.members);
  }
  return [...places].map(([place, prop]) => `${prop} (${place})`);
};

/** The components of the repository at `root`, which ends with a slash. */
export const repoApi = (root: string) => {
  const configs = ['react', 'charts'].map((name) => {
    const config = ts.getParsedCommandLineOfConfigFile(
      `${root}packages/${name}/tsconfig.json`,
      { noEmit: true },
      {
        ...ts.sys,
        onUnRecoverableConfigFileDiagnostic: ({ messageText }) => {
          throw new Error(ts.flattenDiagnosticMessageText(messageText, '\n'));
        },
      }
    );
    if (!config) throw new Error(`docs/api: no tsconfig.json for ${name}`);
    return config;
  });
  // The Storybook app documents components of the packages too (the pages of Examples).
  const appStories = ts.sys.readDirectory(`${root}apps/storybook/stories`, ['.stories.tsx']);
  const program = ts.createProgram(
    [...configs.flatMap((config) => config.fileNames), ...appStories],
    { ...configs[0].options, rootDir: undefined }
  );
  return readApi(program, {
    root,
    entries: Object.fromEntries(['react', 'charts'].flatMap((name) => entriesOf(root, name))),
  });
};
