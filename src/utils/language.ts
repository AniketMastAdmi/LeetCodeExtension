export const LANGUAGE_EXTENSION_MAP: Record<string, string> = {
  python: 'py',
  python3: 'py',
  py: 'py',
  'c++': 'cpp',
  cpp: 'cpp',
  c: 'c',
  java: 'java',
  javascript: 'js',
  js: 'js',
  typescript: 'ts',
  ts: 'ts',
  golang: 'go',
  go: 'go',
  rust: 'rs',
  rs: 'rs',
  kotlin: 'kt',
  kt: 'kt',
  'c#': 'cs',
  csharp: 'cs',
  cs: 'cs',
  swift: 'swift',
  ruby: 'rb',
  rb: 'rb',
  scala: 'scala',
  php: 'php',
  sql: 'sql',
  mysql: 'sql',
  mssql: 'sql',
  oraclesql: 'sql',
  postgresql: 'sql',
  bash: 'sh',
  sh: 'sh',
  elixir: 'ex',
  dart: 'dart',
  racket: 'rkt',
  erlang: 'erl',
};

export const CANONICAL_LANGUAGE_NAMES: Record<string, string> = {
  python: 'Python',
  python3: 'Python',
  py: 'Python',
  'c++': 'C++',
  cpp: 'C++',
  c: 'C',
  java: 'Java',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  golang: 'Go',
  go: 'Go',
  rust: 'Rust',
  rs: 'Rust',
  kotlin: 'Kotlin',
  kt: 'Kotlin',
  'c#': 'C#',
  csharp: 'C#',
  cs: 'C#',
  swift: 'Swift',
  ruby: 'Ruby',
  scala: 'Scala',
  php: 'PHP',
  sql: 'SQL',
  bash: 'Bash',
  elixir: 'Elixir',
  dart: 'Dart',
  racket: 'Racket',
  erlang: 'Erlang',
};

/**
 * Gets file extension for a given LeetCode language string.
 */
export function getLanguageExtension(lang: string): string {
  const normalized = lang.toLowerCase().trim();
  return LANGUAGE_EXTENSION_MAP[normalized] || 'txt';
}

/**
 * Gets canonical display name for a language (e.g. "python3" -> "Python").
 */
export function getCanonicalLanguageName(lang: string): string {
  const normalized = lang.toLowerCase().trim();
  return CANONICAL_LANGUAGE_NAMES[normalized] || lang;
}

/**
 * Format 4-digit problem number (e.g. 1 -> "0001", 157 -> "0157", 1024 -> "1024").
 */
export function formatProblemNumber(id: string): string {
  const num = parseInt(id.replace(/\D/g, ''), 10);
  if (isNaN(num)) return id.padStart(4, '0');
  return num.toString().padStart(4, '0');
}

/**
 * Format folder name e.g. "0001_Two_Sum"
 */
export function getProblemFolderName(id: string, title: string): string {
  const paddedId = formatProblemNumber(id);
  const formattedTitle = title
    .replace(/[^a-zA-Z0-9\s-_]/g, '')
    .trim()
    .replace(/[\s-]+/g, '_');
  return `${paddedId}_${formattedTitle}`;
}
