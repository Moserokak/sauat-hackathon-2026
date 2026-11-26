import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = ['case_001.json', 'case_002.json', 'case_003.json'];
const allowedTypes = new Set(['find', 'evidence_select', 'inference_evidence']);
const allowedStatuses = new Set(['draft', 'needs_human_review', 'approved']);
const bilingual = (value) => value && ['kk', 'ru'].every((lang) =>
  typeof value[lang] === 'string' && value[lang].trim().length > 0);
const unique = (values) => new Set(values).size === values.length;
const errors = [];
const answerPositions = { a: 0, b: 0, c: 0 };

function check(ok, file, where, message) {
  if (!ok) errors.push(`${file} ${where}: ${message}`);
}

function exactKeys(value, expected, file, where) {
  const actual = value && typeof value === 'object' && !Array.isArray(value)
    ? Object.keys(value).sort() : [];
  check(JSON.stringify(actual) === JSON.stringify([...expected].sort()), file, where,
    `field set differs from template: ${actual.join(', ')}`);
}

for (const file of files) {
  let content;
  try {
    content = JSON.parse(readFileSync(join(root, 'delivery', file), 'utf8'));
  } catch (error) {
    errors.push(`${file}: cannot parse JSON (${error.message})`);
    continue;
  }

  exactKeys(content,
    ['schemaVersion', 'id', 'kind', 'reviewStatus', 'title', 'hook', 'documents', 'tasks', 'rewardId', 'sources'],
    file, '$');
  check(content.schemaVersion === 1, file, '$', 'schemaVersion must be 1');
  check(content.id === file.slice(0, -5), file, '$', 'id must match filename');
  check(content.kind === 'practice', file, '$', 'kind must be practice');
  check(allowedStatuses.has(content.reviewStatus), file, '$', 'invalid reviewStatus');
  check(content.reviewStatus === 'draft', file, '$', 'human approval is not recorded');
  check(bilingual(content.title) && bilingual(content.hook), file, '$', 'title and hook need kk/ru');
  check(Array.isArray(content.documents) && content.documents.length >= 1, file, '$', 'documents missing');
  check(Array.isArray(content.tasks) && content.tasks.length === 4, file, '$', 'expected four tasks');
  check(typeof content.rewardId === 'string' && content.rewardId.length > 0, file, '$', 'rewardId missing');
  check(Array.isArray(content.sources) && content.sources.length > 0, file, '$', 'sources missing');
  if (!Array.isArray(content.documents) || !Array.isArray(content.tasks)) continue;

  for (const doc of content.documents) {
    exactKeys(doc, ['id', 'segments'], file, `document ${doc.id}`);
    check(Array.isArray(doc.segments) && doc.segments.length > 0, file,
      `document ${doc.id}`, 'segments missing');
  }
  const documentIds = content.documents.map((doc) => doc.id);
  const segments = content.documents.flatMap((doc) => doc.segments ?? []);
  const segmentIds = segments.map((segment) => segment.id);
  check(unique(documentIds), file, 'documents', 'duplicate document ID');
  check(unique(segmentIds), file, 'documents', 'duplicate segment ID');
  for (const segment of segments) {
    exactKeys(segment, ['id', 'text'], file, `segment ${segment.id}`);
    check(bilingual(segment.text), file, segment.id, 'segment needs kk/ru');
  }

  const taskIds = content.tasks.map((task) => task.id);
  check(unique(taskIds), file, 'tasks', 'duplicate task ID');
  for (const task of content.tasks) {
    const where = `task ${task.id}`;
    exactKeys(task,
      ['id', 'skill', 'type', 'question', 'options', 'correctOptionIds', 'acceptedEvidenceSets', 'hints', 'explanation'],
      file, where);
    check(allowedTypes.has(task.type), file, where, 'unknown task type');
    check(typeof task.skill === 'string' && task.skill.length > 0, file, where, 'skill missing');
    check(bilingual(task.question) && bilingual(task.explanation), file, where, 'question/explanation need kk/ru');
    check(Array.isArray(task.options) && task.options.length >= 2, file, where, 'at least two options required');
    check(Array.isArray(task.hints) && task.hints.length === 3, file, where, 'exactly three hints required');
    if (!Array.isArray(task.options) || !Array.isArray(task.hints)) continue;
    const optionIds = task.options.map((option) => option.id);
    const hintIds = task.hints.map((hint) => hint.id);
    check(unique(optionIds), file, where, 'duplicate option ID');
    check(unique(hintIds), file, where, 'duplicate hint ID');
    for (const option of task.options) {
      exactKeys(option, ['id', 'text'], file, `${where} option ${option.id}`);
      check(bilingual(option.text), file, where, `option ${option.id} needs kk/ru`);
    }
    for (const hint of task.hints) {
      exactKeys(hint, ['id', 'text'], file, `${where} hint ${hint.id}`);
      check(bilingual(hint.text), file, where, `hint ${hint.id} needs kk/ru`);
    }
    check(Array.isArray(task.correctOptionIds) && task.correctOptionIds.length === 1, file, where, 'expected one correct option');
    for (const id of task.correctOptionIds ?? []) {
      check(optionIds.includes(id), file, where, `answer ${id} does not exist`);
      if (id in answerPositions) answerPositions[id]++;
    }
    check(Array.isArray(task.acceptedEvidenceSets) && task.acceptedEvidenceSets.length > 0, file, where, 'evidence sets missing');
    for (const set of Array.isArray(task.acceptedEvidenceSets) ? task.acceptedEvidenceSets : []) {
      check(Array.isArray(set) && set.length > 0 && unique(set), file, where, 'invalid evidence set');
      for (const id of set ?? []) check(segmentIds.includes(id), file, where, `evidence ${id} does not exist`);
    }
  }

  for (const source of content.sources ?? []) {
    exactKeys(source, ['title', 'url', 'accessedAt'], file, 'source');
    check(typeof source.title === 'string' && source.title.trim().length > 0, file, 'sources', 'title missing');
    check(typeof source.url === 'string' && /^https:\/\/\S+$/.test(source.url), file, 'sources', 'HTTPS URL missing');
    check(typeof source.accessedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(source.accessedAt), file, 'sources', 'accessedAt must be YYYY-MM-DD');
  }
  console.log(`OK ${file}: ${content.tasks.length} tasks, ${segments.length} segments, ${content.sources.length} sources`);
}

check(Object.values(answerPositions).every((count) => count === 4),
  'practice cases', 'answers', `A/B/C positions should each occur four times; got ${JSON.stringify(answerPositions)}`);

try {
  const manifest = readFileSync(join(root, 'delivery', 'REVIEW_VERSIONS.md'), 'utf8');
  for (const file of [...files, 'DIAGNOSTICS_DRAFT.md', 'REVEALS_DRAFT.md', 'SAUAT_hackathon_presentation_DRAFT.pptx']) {
    const row = manifest.split('\n').find((line) => line.includes(`| \`${file}\` |`));
    const expected = row?.match(/`([0-9a-fA-F]{64})`/)?.[1];
    check(Boolean(expected), file, 'REVIEW_VERSIONS.md', 'SHA-256 missing or malformed');
    if (expected) {
      const actual = createHash('sha256')
        .update(readFileSync(join(root, 'delivery', file)))
        .digest('hex');
      check(actual.toLowerCase() === expected.toLowerCase(), file,
        'REVIEW_VERSIONS.md', 'SHA-256 differs from current file');
    }
  }
} catch (error) {
  errors.push(`REVIEW_VERSIONS.md: cannot verify SHA-256 (${error.message})`);
}

const worksheetCheck = spawnSync(process.execPath,
  [join(root, 'tools', 'render-worksheets.mjs'), '--check'], { encoding: 'utf8' });
if (worksheetCheck.status !== 0) {
  errors.push(`worksheets: ${worksheetCheck.stderr.trim() || worksheetCheck.error?.message || 'check failed'}`);
} else {
  console.log(worksheetCheck.stdout.trim());
}

if (errors.length > 0) {
  for (const error of errors) console.error(`ERROR ${error}`);
  process.exitCode = 1;
} else {
  console.log('PASS: all content checks completed');
}
