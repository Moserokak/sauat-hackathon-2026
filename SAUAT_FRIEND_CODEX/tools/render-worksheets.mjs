import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'delivery', 'worksheets');
const cases = ['case_001', 'case_002', 'case_003'];
const languages = ['kk', 'ru'];
const checkOnly = process.argv.includes('--check');
let mismatches = 0;
const labels = {
  kk: {
    draft: 'ЖОБА / АДАМ ТЕКСЕРУІ ҚАЖЕТ',
    instruction: 'Мәтінді оқы. Әр тапсырмада бір жауапты таңда да, оны дәлелдейтін үзінді ID-ін жаз.',
    text: 'Мәтін', tasks: 'Тапсырмалар', answer: 'Жауап', evidence: 'Дәлел болатын үзінділердің ID-лері',
    reason: 'Жауабыңды қысқаша түсіндір', key: 'Мұғалімге арналған жауап кілті',
    hints: 'Көмектер (біртіндеп көрсету)', explanation: 'Түсіндірме', source: 'Дереккөздер'
  },
  ru: {
    draft: 'ЧЕРНОВИК / НУЖНА ПРОВЕРКА ЧЕЛОВЕКОМ',
    instruction: 'Прочитай текст. В каждом задании выбери один ответ и запиши ID фрагмента, который его доказывает.',
    text: 'Текст', tasks: 'Задания', answer: 'Ответ', evidence: 'ID фрагментов-доказательств',
    reason: 'Коротко объясни свой выбор', key: 'Ключ для учителя',
    hints: 'Подсказки (показывать по одной)', explanation: 'Объяснение', source: 'Источники'
  }
};

if (!checkOnly) mkdirSync(out, { recursive: true });

function output(file, content) {
  if (!checkOnly) {
    writeFileSync(file, content, 'utf8');
    return;
  }
  try {
    if (readFileSync(file, 'utf8') === content) return;
  } catch {
    // A missing sheet is reported in the same way as a stale sheet.
  }
  console.error(`STALE ${file}`);
  mismatches++;
}

for (const id of cases) {
  const bytes = readFileSync(join(root, 'delivery', `${id}.json`));
  const data = JSON.parse(bytes.toString('utf8'));
  const hash = createHash('sha256').update(bytes).digest('hex').toUpperCase();
  if (data.reviewStatus !== 'draft') throw new Error(`${id}: expected draft`);

  for (const lang of languages) {
    const l = labels[lang];
    const common = [`# ${data.title[lang]}`, '', `**${l.draft}** · ${id} · SHA-256: \`${hash}\``, ''];
    const student = [...common, data.hook[lang], '', l.instruction, '', `## ${l.text}`, ''];
    for (const doc of data.documents) {
      for (const segment of doc.segments) student.push(`**${segment.id}.** ${segment.text[lang]}`, '');
    }
    student.push(`## ${l.tasks}`, '');
    for (const task of data.tasks) {
      student.push(`### ${task.id}. ${task.question[lang]}`, '');
      for (const option of task.options) student.push(`- [ ] **${option.id.toUpperCase()}** — ${option.text[lang]}`);
      student.push('', `${l.answer}: ______`, `${l.evidence}: ____________________`,
        `${l.reason}: __________________________________________________`, '');
    }

    const teacher = [...common, `## ${l.key}`, ''];
    for (const task of data.tasks) {
      teacher.push(`### ${task.id}. ${task.question[lang]}`, '',
        `${l.answer}: **${task.correctOptionIds.map((x) => x.toUpperCase()).join(', ')}**`,
        `${l.evidence}: **${task.acceptedEvidenceSets.map((set) => `{${set.join(', ')}}`).join(' / ')}**`,
        `${l.explanation}: ${task.explanation[lang]}`, '', `${l.hints}:`, '');
      for (const hint of task.hints) teacher.push(`${hint.id}. ${hint.text[lang]}`);
      teacher.push('');
    }
    teacher.push(`## ${l.source}`, '');
    for (const source of data.sources) teacher.push(`- ${source.title}: ${source.url} (${source.accessedAt})`);
    teacher.push('');

    output(join(out, `${id}_${lang}_student_DRAFT.md`), student.join('\n'));
    output(join(out, `${id}_${lang}_teacher_DRAFT.md`), teacher.join('\n'));
  }
}

if (checkOnly) {
  if (mismatches) process.exitCode = 1;
  else console.log('PASS: all draft worksheets match current JSON');
} else {
  console.log(`Generated ${cases.length * languages.length * 2} draft worksheets in delivery/worksheets`);
}
