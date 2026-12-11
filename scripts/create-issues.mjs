// Creates the 12 GitHub issues. Needs GitHub CLI: gh auth login
// Add --dry-run to preview. Safe to re-run: existing titles are skipped and assignees are updated.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

const dry = process.argv.includes('--dry-run');
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' });
const team = JSON.parse(readFileSync('docs/team.json', 'utf8'));
const existing = dry ? [] : JSON.parse(gh('issue', 'list', '--state', 'all', '--limit', '200', '--json', 'number,title'));

for (const file of readdirSync('docs/issues').sort()) {
  const [heading, ...rest] = readFileSync(`docs/issues/${file}`, 'utf8').split('\n');
  const title = heading.replace(/^# /, '');
  const user = team[String(Number(file.replace('.md', '')))];
  if (dry) { console.log(`${title}  ->  ${user || '(unassigned)'}`); continue; }

  let number = existing.find((issue) => issue.title === title)?.number;
  if (!number) {
    number = gh('issue', 'create', '--title', title, '--body', rest.join('\n').trim()).trim().split('/').pop();
    console.log(`Created #${number} ${title}`);
  }
  if (user) {
    try { gh('issue', 'edit', String(number), '--add-assignee', user); }
    catch { console.warn(`Could not assign ${user} to #${number}. Have they accepted the invite?`); }
  }
}
