#!/usr/bin/env node

/**
 * feedbackの記録の形式を検査するスクリプト
 *
 * 次の3点を検査し、1つでも外れたら終了コード1で外れた箇所を表示します。
 *
 * - feedback型の`metadata.occurrences`が正の整数か
 * - feedback型の`metadata.last_seen`が`YYYY-MM-DD`の実在する日付か
 * - `index.md`の一覧の行数と、記録のファイル数が一致するか
 *
 * 合格した場合は、精査の対象になる記録(`user_`以外)の件数も表示します。
 * 件数が目安に届いていれば、精査の提案が要ることを知らせます。
 *
 * `--report`でレポートのパスを渡したときだけ、節の構成(h1・h2の見出し)が
 * `assets/report-sample.md`と一致するかも検査します。
 * 項目ごとの見出し(h3以降)はレポートの内容で変わるため、比較の対象にしません。
 *
 * シェルコマンドを実行しないため、zxではなくNode.js標準モジュールで実装しています。
 *
 * 使用例(プロジェクトルートで実行。スキルを`.agents/skills/feedback/`へ置いた場合):
 *   node .agents/skills/feedback/scripts/validate-memories.mjs
 *   node .agents/skills/feedback/scripts/validate-memories.mjs --memories /path/to/feedback
 *   node .agents/skills/feedback/scripts/validate-memories.mjs --report report-feedback-20261128.md
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

/** このスクリプトのあるディレクトリ */
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

/** 見出し構成の正本 */
const DEFAULT_SAMPLE_PATH = path.resolve(SCRIPT_DIR, '../assets/report-sample.md');

/** 記録のフォルダー(プロジェクトルート相対の既定値) */
const DEFAULT_MEMORIES_DIR = '.github/feedback';

/** 索引ファイルの名前 */
const INDEX_FILENAME = 'index.md';

/** feedback型の記録の接頭辞 */
const FEEDBACK_PREFIX = 'feedback_';

/** user型の記録の接頭辞(精査の対象に数えない) */
const USER_PREFIX = 'user_';

/** 精査を提案する件数の目安 */
const REVIEW_THRESHOLD = 20;

/** 日付の書式 */
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** レポートの見出し構成の比較で対象にする最大レベル(節の構成) */
const SECTION_HEADING_LEVEL = 2;

/** 検査に失敗したときの終了コード */
const EXIT_INVALID = 1;

/** 使い方の誤りに対する終了コード */
const EXIT_USAGE = 2;

/**
 * ヘルプテキストを表示します。
 *
 * @returns {void}
 */
function showHelp() {
  console.log(`
feedbackの記録の形式を検査するスクリプト

使用方法:
  validate-memories.mjs [オプション]

オプション:
  --memories <ディレクトリ>  記録のフォルダー(デフォルト: ${DEFAULT_MEMORIES_DIR})
  --index <ファイル>         索引ファイル(デフォルト: <記録のフォルダー>/${INDEX_FILENAME})
  --report <ファイル>        レポートのパス。指定したときだけ節の構成(h1・h2)を検査する
  --sample <ファイル>        節構成の正本(デフォルト: assets/report-sample.md)
  --root <ディレクトリ>      プロジェクトルート(デフォルト: カレントディレクトリ)
  --help, -h                 このヘルプを表示

終了コード:
  0  すべての検査に合格
  ${EXIT_INVALID}  検査に失敗(外れた箇所を表示)
  ${EXIT_USAGE}  オプションの指定の誤り
`);
}

/**
 * コマンドライン引数を解析します。
 *
 * @param {string[]} args コマンドライン引数(スクリプトパスを除く)
 * @returns {{ root: string, memories: string, index: string, report?: string, sample: string }} 解析結果
 * @throws {Error} 値のないオプションを指定した場合
 */
function parseArgs(args) {
  const values = {};
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg.startsWith('--')) continue;
    const value = args[i + 1];
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`${arg} には値が必要です。`);
    }
    values[arg.slice(2)] = value;
    i += 1;
  }

  const root = path.resolve(values.root ?? process.cwd());
  const memories = path.resolve(root, values.memories ?? DEFAULT_MEMORIES_DIR);
  return {
    root,
    memories,
    index: values.index ? path.resolve(values.index) : path.join(memories, INDEX_FILENAME),
    report: values.report ? path.resolve(root, values.report) : undefined,
    sample: values.sample ? path.resolve(values.sample) : DEFAULT_SAMPLE_PATH,
  };
}

/**
 * フロントマターを読み取ります。
 *
 * 入れ子は`metadata`の1階層だけを対象にした簡易的な解析です。
 *
 * @param {string} text ファイルの内容
 * @returns {{ fields: Record<string, string>, metadata: Record<string, string> } | undefined} 解析結果
 */
function readFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return undefined;
  const end = lines.indexOf('---', 1);
  if (end === -1) return undefined;

  const fields = {};
  const metadata = {};
  let target = fields;
  for (const line of lines.slice(1, end)) {
    const match = /^(\s*)([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!match) continue;
    const [, indent, key, value] = match;
    if (indent.length === 0) {
      if (key === 'metadata' && value === '') {
        target = metadata;
        continue;
      }
      target = fields;
      fields[key] = value;
      continue;
    }
    target[key] = value;
  }
  return { fields, metadata };
}

/**
 * `YYYY-MM-DD`の書式と実在する日付かを判定します。
 *
 * @param {string} value 判定する値
 * @returns {boolean} 妥当な日付ならtrue
 */
function isValidDate(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/**
 * 記録のファイルの一覧を返します。
 *
 * @param {string} directory 記録のフォルダー
 * @returns {string[]} `.md`ファイルの名前(`index.md`を除く)
 */
function listMemoryFiles(directory) {
  return readdirSync(directory)
    .filter((name) => name.endsWith('.md') && name !== INDEX_FILENAME)
    .sort();
}

/**
 * 索引ファイルの一覧の行数を数えます。
 *
 * @param {string} indexText 索引ファイルの内容
 * @returns {number} `-`で始まる行の数
 */
function countIndexEntries(indexText) {
  return indexText.split(/\r?\n/).filter((line) => /^-\s/.test(line)).length;
}

/**
 * Markdownの見出しを、出現順に抽出します。
 *
 * ATX形式とsetext形式の両方を対象にします。
 *
 * @param {string} text Markdownの内容
 * @param {number} [maxLevel] 抽出する最大の見出しレベル(省略時は6)
 * @returns {Array<{ level: number, text: string }>} 見出しの一覧
 */
function extractHeadings(text, maxLevel = 6) {
  const lines = text.split(/\r?\n/);
  const headings = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const atx = /^(#{1,6})\s+(.*?)\s*$/.exec(line);
    if (atx) {
      if (atx[1].length <= maxLevel) {
        headings.push({ level: atx[1].length, text: atx[2] });
      }
      continue;
    }
    if (line.trim() === '' || i === 0 || /^\s*([-*+]|\d+\.)\s/.test(line)) continue;

    const next = lines[i + 1] ?? '';
    if (/^=+\s*$/.test(next)) {
      if (maxLevel >= 1) headings.push({ level: 1, text: line.trim() });
      i += 1;
    } else if (/^-{2,}\s*$/.test(next)) {
      if (maxLevel >= 2) headings.push({ level: 2, text: line.trim() });
      i += 1;
    }
  }
  return headings;
}

/**
 * 2つの見出しの並びの違いを、人が読める形で返します。
 *
 * @param {Array<{ level: number, text: string }>} actual 検査対象の見出し
 * @param {Array<{ level: number, text: string }>} expected 正本の見出し
 * @returns {string[]} 違いの説明
 */
function compareHeadings(actual, expected) {
  const format = (heading) => `${'#'.repeat(heading.level)} ${heading.text}`;
  const differences = [];
  const length = Math.max(actual.length, expected.length);

  for (let i = 0; i < length; i += 1) {
    const a = actual[i];
    const e = expected[i];
    if (a && e && a.level === e.level && a.text === e.text) continue;
    if (!a) {
      differences.push(`${i + 1}番目の見出しが不足しています: ${format(e)}`);
      continue;
    }
    if (!e) {
      differences.push(`${i + 1}番目の見出しが余分です: ${format(a)}`);
      continue;
    }
    differences.push(`${i + 1}番目の見出しが一致しません: 期待=${format(e)} / 実際=${format(a)}`);
  }
  return differences;
}

/**
 * 記録の形式を検査します。
 *
 * @param {{ memories: string, index: string, report?: string, sample: string }} options 検査の対象
 * @returns {string[]} 指摘の一覧(空なら合格)
 */
function validate(options) {
  const problems = [];
  if (!existsSync(options.memories) || !statSync(options.memories).isDirectory()) {
    return [`記録のフォルダーが存在しません: ${options.memories}`];
  }

  const files = listMemoryFiles(options.memories);
  for (const name of files) {
    const filePath = path.join(options.memories, name);
    const frontmatter = readFrontmatter(readFileSync(filePath, 'utf8'));
    const isFeedback = name.startsWith(FEEDBACK_PREFIX) || frontmatter?.metadata.type === 'feedback';
    if (!isFeedback) continue;

    if (!frontmatter) {
      problems.push(`${filePath}: フロントマターを読み取れません`);
      continue;
    }

    const occurrences = frontmatter.metadata.occurrences;
    if (occurrences === undefined) {
      problems.push(`${filePath}: metadata.occurrences がありません`);
    } else if (!/^[1-9]\d*$/.test(occurrences)) {
      problems.push(`${filePath}: metadata.occurrences が正の整数ではありません(値: ${occurrences})`);
    }

    const lastSeen = frontmatter.metadata.last_seen;
    if (lastSeen === undefined) {
      problems.push(`${filePath}: metadata.last_seen がありません`);
    } else if (!isValidDate(lastSeen)) {
      problems.push(`${filePath}: metadata.last_seen が YYYY-MM-DD の日付ではありません(値: ${lastSeen})`);
    }
  }

  if (!existsSync(options.index)) {
    problems.push(`索引ファイルが存在しません: ${options.index}`);
  } else {
    const entries = countIndexEntries(readFileSync(options.index, 'utf8'));
    if (entries !== files.length) {
      problems.push(`${options.index}: 索引の行数(${entries})と記録のファイル数(${files.length})が一致しません`);
    }
  }

  if (options.report) {
    if (!existsSync(options.report)) {
      problems.push(`レポートが見つかりません: ${options.report}`);
    } else if (!existsSync(options.sample)) {
      problems.push(`見出し構成の正本が見つかりません: ${options.sample}`);
    } else {
      const actual = extractHeadings(readFileSync(options.report, 'utf8'), SECTION_HEADING_LEVEL);
      const expected = extractHeadings(readFileSync(options.sample, 'utf8'), SECTION_HEADING_LEVEL);
      for (const difference of compareHeadings(actual, expected)) {
        problems.push(`${options.report}: ${difference}`);
      }
    }
  }

  return problems;
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  showHelp();
  process.exit(0);
}

let options;
try {
  options = parseArgs(args);
} catch (error) {
  console.error(`エラー: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(EXIT_USAGE);
}

try {
  const problems = validate(options);
  if (problems.length === 0) {
    console.log('OK: feedbackの記録の形式に問題はありません。');
    const count = listMemoryFiles(options.memories).filter((name) => !name.startsWith(USER_PREFIX)).length;
    console.log(`精査の対象になる記録: ${count}件(目安: ${REVIEW_THRESHOLD}件)`);
    if (count >= REVIEW_THRESHOLD) {
      console.log('目安に届いています。このセッションでまだ提案していなければ、応答の末尾で精査を提案してください。');
    }
    process.exit(0);
  }
  for (const problem of problems) {
    console.error(`NG: ${problem}`);
  }
  console.error(`検査に失敗しました: ${problems.length}件`);
  process.exit(EXIT_INVALID);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`エラー: ${message}`);
  process.exit(EXIT_INVALID);
}
