import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../skills/', import.meta.url);

/** Every Markdown file a skill installs. */
export const skillFiles = () => readdirSync(root, { recursive: true })
  .filter(path => path.endsWith('.md'))
  .map(path => ({ path, text: readFileSync(new URL(path, root), 'utf8') }));

/** API names in code spans: snake_case words, dataset layer IDs and the left side of `name=value`. */
export const identifiers = text => [...text.replace(/```[\s\S]*?```/g, '').matchAll(/`([^`\n]+)`/g)]
  .map(([, code]) => code.replace(/^(?:meta|flood|designation)\./, '').split('=')[0])
  .filter(code => /^[a-z0-9]+(?:[_-][a-z0-9]+)+$/.test(code) && !code.startsWith('example-'));
