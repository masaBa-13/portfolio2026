// サイトのデータ（lib/*-data.ts、i18n の日本語、連絡先）から knowledge.txt を作り直す。
// 使い方: node chat-server/scripts/build-knowledge.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(join(root, 'package.json'));
const ts = require('typescript');

// TS のデータファイルを JS に変換して読み込む（型だけの import は消える）
function load(rel) {
    const src = readFileSync(join(root, rel), 'utf8');
    const js = ts.transpileModule(src, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const mod = { exports: {} };
    new Function('module', 'exports', 'require', js)(mod, mod.exports, () => ({}));
    return mod.exports;
}

const { projectsData } = load('lib/projects-data.ts');
const { timelineData } = load('lib/timeline-data.ts');
const { skillCategories } = load('lib/skills-data.ts');
const { decks } = load('lib/decks-data.ts');
const ja = load('lib/i18n.ts').default.ja;

// 連絡先は Contact.tsx の定数から取る
const contact = readFileSync(join(root, 'components/sections/Contact.tsx'), 'utf8');
const mail = contact.match(/MAIL = '([^']+)'/)[1];
const links = [...contact.matchAll(/\{ name: '([^']+)', url: '([^']+)' \}/g)].map((m) => `${m[1]}: ${m[2]}`);

const out = [];
out.push('# 私について');
for (const s of ja.about.specs) out.push(`- ${s.key}: ${s.value}`);
for (const m of ja.sheet.meta) out.push(`- ${m.label}: ${m.value}`);
out.push(`- 肩書き: ${ja.hero.roles.join(' / ')}`);
out.push(`- 考え方: ${ja.about.philosophy}`);
for (const p of ja.about.summary) out.push(`- ${p}`);

out.push('', '# 経歴（古い順）');
for (const e of timelineData) {
    out.push(`## ${e.date} ${e.title}`, e.description);
    for (const d of e.details) out.push(`- ${d}`);
    if (e.tags.length) out.push(`タグ: ${e.tags.join(', ')}`);
    for (const a of e.articles) out.push(`記事: ${a.title}（${a.source}） ${a.url}`);
}

out.push('', '# プロジェクト');
for (const p of projectsData) {
    out.push(`## ${p.title}（${p.period}）`, p.description, `技術: ${p.tags.join(', ')}`);
    if (p.link) out.push(`リンク: ${p.link}`);
    for (const d of p.documents ?? []) out.push(`資料: ${d.label} ${d.url}`);
    for (const id of p.decks ?? []) if (decks[id]) out.push(`スライド: ${decks[id].title}`);
}

out.push('', '# スキル（自己評価の目安 %）');
for (const c of skillCategories) {
    out.push(`## ${c.name}`, c.skills.map((s) => `${s.name} ${s.level}%`).join(' / '));
}

out.push('', '# 連絡先', `- メール: ${mail}`, ...links.map((l) => `- ${l}`));

const file = join(root, 'chat-server', 'knowledge.txt');
writeFileSync(file, out.join('\n') + '\n');
console.log(`wrote ${file} (${out.join('\n').length} chars)`);
