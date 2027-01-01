import { createElement, type ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';

// The examples of docs/api/ (`make api-docs` copies them under their component). The typecheck holds
// them to the props; this renders each one, as an app would on its server.

const files = import.meta.glob<Record<string, ComponentType>>('./*.tsx', { eager: true });

describe.each(Object.entries(files))('%s', (_file, exported) => {
  test.each(Object.entries(exported))('renders %s', (_name, Example) => {
    // Chatbot draws in a portal, so it gives a server nothing: no error is what counts.
    expect(() => renderToString(createElement(Example))).not.toThrow();
  });
});
