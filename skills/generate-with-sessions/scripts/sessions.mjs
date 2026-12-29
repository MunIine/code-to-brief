#!/usr/bin/env node
// Достаёт из логов Claude Code только разговор: сообщения пользователя, его
// ответы на вопросы и итоговые ответы ИИ. Логи только читает, в сеть не ходит.
//
//   sessions.mjs list   [--project <папка>]... [--skip <id>]
//   sessions.mjs read   [<id>...] [--user-only] [--project <папка>]... [--skip <id>]
//   sessions.mjs search <regex> [--user-only] [--project <папка>]... [--skip <id>]
//   sessions.mjs clean  <папка, которую создал read>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const USER_LIMIT = 4000;
const AI_LIMIT = 6000; // таблицы и цифры обычно в середине ответа, их нельзя вырезать
const PART_LIMIT = 40000; // столько Read открывает за один раз
const SEARCH_FIRST = 20; // мотивы обычно обсуждают в начале проекта
const SEARCH_LAST = 40;
const TMP_PREFIX = 'code-to-brief-sessions-';

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv) {
  const opts = { projects: [], skip: new Set(), userOnly: false, rest: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--project' || arg === '--skip') {
      const value = argv[++i];
      if (value === undefined) fail(`После ${arg} нужно значение`);
      if (arg === '--project') opts.projects.push(value);
      else opts.skip.add(value);
    } else if (arg === '--user-only') opts.userOnly = true;
    else if (arg.startsWith('--')) fail(`Неизвестный параметр: ${arg}`);
    else opts.rest.push(arg);
  }
  if (!opts.projects.length) opts.projects.push(process.cwd());
  return opts;
}

// --- Поиск файлов ---------------------------------------------------------

const fold = (s) => (process.platform === 'win32' ? s.toLowerCase() : s);

function isInside(dir, root) {
  const rel = path.relative(fold(path.resolve(root)), fold(path.resolve(dir)));
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));
}

function firstCwd(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const buffer = Buffer.alloc(512 * 1024);
    const size = fs.readSync(fd, buffer, 0, buffer.length, 0);
    const match = buffer.toString('utf8', 0, size).match(/"cwd":("(?:[^"\\]|\\.)*")/);
    return match ? JSON.parse(match[1]) : null;
  } finally {
    fs.closeSync(fd);
  }
}

function findFiles(projects) {
  const base = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
  if (!fs.existsSync(base)) return [];
  const dirs = fs.readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory());
  const found = new Set();
  for (const project of projects) {
    const root = path.resolve(project);
    // Очень длинные имена Claude Code обрезает и дополняет хешем.
    const slug = fold(root.replace(/[^a-zA-Z0-9]/g, '-')).slice(0, 200);
    for (const dir of dirs) {
      const name = fold(dir.name);
      if (!name.startsWith(slug)) continue;
      const full = path.join(base, dir.name);
      for (const file of fs.readdirSync(full)) {
        if (!file.endsWith('.jsonl')) continue;
        const target = path.join(full, file);
        // Точное совпадение берём целиком: проект могли переименовать, и внутри
        // останется старый путь. Остальные папки - это вложенные папки и
        // worktree проекта либо соседи с похожим именем, их различает cwd.
        if (name !== slug) {
          const cwd = firstCwd(target);
          if (!cwd || !isInside(cwd, root)) continue;
        }
        found.add(target);
      }
    }
  }
  return [...found];
}

// --- Разбор ---------------------------------------------------------------

const SECRETS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, '[скрыто]'],
  [/\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}/g, '[скрыто]'],
  [/\b(?:gh[pousr]_|github_pat_|glpat-|xox[abprs]-|hf_|npm_)[A-Za-z0-9_-]{10,}/g, '[скрыто]'],
  [/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, '[скрыто]'],
  [/\bAIza[A-Za-z0-9_-]{30,}/g, '[скрыто]'],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/g, '[скрыто]'],
  [/\b\d{8,10}:[A-Za-z0-9_-]{35}(?![A-Za-z0-9_-])/g, '[скрыто]'],
  [/(\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]*:)[^\s@/]+(@)/gi, '$1[скрыто]$2'],
  [/((?:password|passwd|secret|token|api[-_]?key|пароль|токен)["'`]?\s*[:=]\s*["'`]?)[^\s"'`,;]{6,}/gi, '$1[скрыто]'],
];

function clean(text) {
  let out = text.replace(/<(system-reminder|artifact-view-context)\b[^>]*>[\s\S]*?<\/\1>/g, '');
  for (const [pattern, replacement] of SECRETS) out = out.replace(pattern, replacement);
  return out.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

function cut(text, limit) {
  if (text.length <= limit) return text;
  const head = Math.floor(limit * 0.7);
  const tail = limit - head;
  return `${text.slice(0, head)}\n[... пропущено ${text.length - limit} знаков ...]\n${text.slice(-tail)}`;
}

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.map((b) => (b?.type === 'text' ? b.text : b?.type === 'image' ? '[изображение]' : '')).filter(Boolean).join('\n');
}

// Служебные вставки приходят от имени user, но человек их не писал.
const SERVICE = /^\s*(?:<(?:task-notification|agent-message|local-command-|bash-|side-sessions-event|ci-monitor-event|command-(?:name|message))|\[Request interrupted|\[Image: |Caveat: |This session is being continued from)/;

function humanText(raw) {
  const command = raw.match(/<command-name>([\s\S]*?)<\/command-name>/);
  if (command && /^\s*<command-/.test(raw)) {
    const args = raw.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1].trim();
    return args ? clean(`${command[1].trim()} ${args}`) : '';
  }
  const text = clean(raw);
  return SERVICE.test(text) ? '' : text;
}

function answersOf(entry) {
  const result = entry.toolUseResult;
  if (result && typeof result === 'object' && result.answers && typeof result.answers === 'object') {
    return Object.entries(result.answers).map(([question, answer]) => {
      const note = result.annotations?.[question]?.notes;
      const value = Array.isArray(answer) ? answer.join(', ') : String(answer);
      return `Вопрос ИИ: ${question}\nОтвет: ${value}${note ? `\nПримечание: ${note}` : ''}`;
    }).join('\n\n');
  }
  // Пользователь отклонил действие и объяснил, что не так.
  const content = entry.message?.content;
  if (!Array.isArray(content)) return '';
  for (const block of content) {
    if (block?.type !== 'tool_result' || !block.is_error) continue;
    const said = textOf(block.content).match(/^The user doesn't want to[\s\S]*?the user said:\s*([\s\S]+)/);
    if (said) return `Отклонил действие ИИ: ${said[1].split(/\n\nNote: /)[0]}`;
  }
  return '';
}

function parseSession(file) {
  const session = { id: path.basename(file, '.jsonl'), title: '', events: [], broken: 0 };
  let custom = '';
  let ai = '';
  const buffer = fs.readFileSync(file);
  for (let start = 0; start < buffer.length;) {
    let end = buffer.indexOf(10, start);
    if (end === -1) end = buffer.length;
    const line = buffer.subarray(start, end);
    start = end + 1;

    // В логах сотни мегабайт результатов инструментов: не разбираем их зря.
    const has = (s) => line.includes(s);
    const isUser = has('"type":"user"');
    if (isUser && has('"tool_result"') && !has('"answers"') && !has("The user doesn't want to")) continue;
    if (!isUser && !has('"type":"assistant"') && !has('-title"') && !has('"queued_command"')) continue;

    let entry;
    try {
      entry = JSON.parse(line.toString('utf8'));
    } catch {
      if (line.length) session.broken++;
      continue;
    }
    if (entry.type === 'custom-title') custom = entry.customTitle || custom;
    else if (entry.type === 'ai-title') ai = entry.aiTitle || ai;
    if (entry.isSidechain || entry.isMeta || entry.isCompactSummary || entry.isApiErrorMessage) continue;

    let role = 'user';
    let text = '';
    if (entry.type === 'assistant') {
      role = 'ai';
      text = clean(textOf(entry.message?.content));
    } else if (entry.type === 'user') {
      const isResult = Array.isArray(entry.message?.content) && entry.message.content.some((b) => b?.type === 'tool_result');
      if (isResult) text = clean(answersOf(entry));
      else if (!entry.origin || entry.origin.kind === 'human') text = humanText(textOf(entry.message?.content));
    } else if (entry.type === 'attachment' && entry.attachment?.type === 'queued_command') {
      // Сообщение, которое пользователь отправил, пока ИИ ещё работал.
      const { origin, prompt, isMeta } = entry.attachment;
      if (!isMeta && (!origin || origin.kind === 'human')) text = humanText(textOf(prompt));
    }
    if (text) session.events.push({ role, text, time: entry.timestamp || '', uuid: entry.uuid });
  }
  session.title = clean(custom || ai).replace(/\s+/g, ' ');
  return session;
}

// Из каждого хода ИИ оставляем последнее сообщение: в нём итог, а до него
// обычно идут заметки по ходу работы.
function keepFinalReplies(events) {
  return events.filter((event, i) => event.role === 'user' || events[i + 1]?.role !== 'ai');
}

function load(opts) {
  const files = findFiles(opts.projects).filter((f) => !opts.skip.has(path.basename(f, '.jsonl')));
  const sessions = files.map(parseSession);
  const broken = sessions.reduce((sum, s) => sum + s.broken, 0);
  if (broken) console.error(`Не удалось разобрать строк: ${broken}`);

  const start = (s) => s.events[0]?.time || '';
  sessions.sort((a, b) => (start(a) < start(b) ? -1 : 1));
  // Ответвлённая сессия начинается с копии исходной.
  const seen = new Set();
  for (const session of sessions) {
    session.events = keepFinalReplies(session.events.filter(({ uuid }) => {
      if (!uuid) return true;
      if (seen.has(uuid)) return false;
      seen.add(uuid);
      return true;
    }));
  }
  return sessions.filter((s) => s.events.some((e) => e.role === 'user'));
}

// --- Вывод ----------------------------------------------------------------

const day = (time) => time.slice(0, 10) || '?';

function describe(session) {
  const users = session.events.filter((e) => e.role === 'user');
  const title = session.title || users[0].text.replace(/\s+/g, ' ').slice(0, 80);
  const from = day(session.events[0].time);
  const to = day(session.events.at(-1).time);
  return { title, users: users.length, period: from === to ? from : `${from} - ${to}` };
}

function render(session, userOnly) {
  const info = describe(session);
  const blocks = [`# Сессия: ${info.title}\n\n${info.period}, id ${session.id}`];
  for (const event of session.events) {
    if (userOnly && event.role === 'ai') continue;
    const user = event.role === 'user';
    blocks.push(`## ${user ? 'Пользователь' : 'ИИ'}, ${day(event.time)}\n\n${cut(event.text, user ? USER_LIMIT : AI_LIMIT)}`);
  }
  return blocks;
}

const sizeOf = (blocks) => blocks.reduce((sum, b) => sum + b.length + 2, 0);
const kilo = (n) => `${Math.max(1, Math.round(n / 1000))}k`;

function list(sessions) {
  if (!sessions.length) return console.log('Сессий этого проекта не найдено.');
  let full = 0;
  let own = 0;
  const rows = sessions.map((session) => {
    const info = describe(session);
    const size = sizeOf(render(session, false));
    const ownSize = sizeOf(render(session, true));
    full += size;
    own += ownSize;
    return `${session.id} | ${info.period} | сообщений: ${info.users} | ${kilo(size)}, пользователь: ${kilo(ownSize)} | ${info.title}`;
  });
  console.log(`Сессий: ${sessions.length}. Объём в знаках: ${kilo(full)}, только сообщения пользователя: ${kilo(own)}.\n`);
  console.log(rows.join('\n'));
}

function read(sessions, ids, userOnly) {
  const missing = ids.filter((id) => !sessions.some((s) => s.id.startsWith(id)));
  if (missing.length) fail(`Не найдены сессии: ${missing.join(', ')}`);
  const chosen = ids.length ? sessions.filter((s) => ids.some((id) => s.id.startsWith(id))) : sessions;
  if (!chosen.length) return console.log('Сессий этого проекта не найдено.');

  const parts = [];
  let current = '';
  for (const block of chosen.flatMap((s) => render(s, userOnly))) {
    if (current && current.length + block.length + 2 > PART_LIMIT) {
      parts.push(current);
      current = '';
    }
    current += block + '\n\n';
  }
  parts.push(current);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), TMP_PREFIX));
  console.log(`Папка: ${dir}\nСессий: ${chosen.length}. Файлы по порядку времени:`);
  parts.forEach((part, i) => {
    const file = path.join(dir, `${String(i + 1).padStart(3, '0')}.md`);
    fs.writeFileSync(file, part, { mode: 0o600 });
    console.log(`${file} (${kilo(part.length)})`);
  });
}

function search(sessions, source, userOnly) {
  if (!source) fail('Нужно выражение для поиска');
  let pattern;
  try {
    pattern = new RegExp(source, 'iu');
  } catch (error) {
    fail(`Неверное выражение: ${error.message}`);
  }
  const found = [];
  for (const session of sessions) {
    for (const event of session.events) {
      if (userOnly && event.role === 'ai') continue;
      const match = pattern.exec(event.text);
      if (!match) continue;
      const from = Math.max(0, match.index - 70);
      const quote = event.text.slice(from, match.index + 130).replace(/\s+/g, ' ');
      found.push({ time: event.time, line: `${session.id.slice(0, 8)} | ${day(event.time)} | ${event.role === 'user' ? 'Пользователь' : 'ИИ'}: ${quote}` });
    }
  }
  // Сессии могут идти параллельно, поэтому сортируем сами сообщения.
  found.sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  const hits = found.map((hit) => hit.line);
  console.log(`Совпадений: ${hits.length}\n`);
  const skipped = hits.length - SEARCH_FIRST - SEARCH_LAST;
  if (skipped > 0) hits.splice(SEARCH_FIRST, skipped, `[... пропущено совпадений: ${skipped}, уточни выражение ...]`);
  console.log(hits.join('\n\n'));
}

function cleanUp(dir) {
  const full = dir && path.resolve(dir);
  const ours = full && path.basename(full).startsWith(TMP_PREFIX) && isInside(full, os.tmpdir());
  if (!ours) fail('Удаляю только временную папку, которую создала команда read');
  fs.rmSync(full, { recursive: true, force: true });
  console.log('Временная папка удалена.');
}

const [command, ...argv] = process.argv.slice(2);
const opts = parseArgs(argv);
if (command === 'list') list(load(opts));
else if (command === 'read') read(load(opts), opts.rest, opts.userOnly);
else if (command === 'search') search(load(opts), opts.rest.join(' '), opts.userOnly);
else if (command === 'clean') cleanUp(opts.rest[0]);
else fail('Команды: list, read, search, clean');
