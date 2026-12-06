import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8');
const corps = read('corps.yml');
const steps = corps.split(/\n\s*- (?=name:|uses:|run:)/);
const indexOf = needle => steps.findIndex(step => step.includes(needle));

test('ADR 0013：月榜只由 Worker 或人工唤起，串行且不取消进行中的运行', () => {
  assert.match(corps, /^on:\n {2}workflow_dispatch:/m);
  assert.doesNotMatch(corps, /^\s+(schedule|push|pull_request):/m);
  assert.match(corps, /concurrency:\n {2}group: corps\n {2}cancel-in-progress: false/);
});

test('缺 KB_TOKEN 时在检出与统计之前报错', () => {
  const check = indexOf('KB_TOKEN" ]');
  assert.ok(check >= 0 && check < indexOf('actions/checkout') && check < indexOf('corp-monthly.mjs run'));
  assert.match(steps[check], /exit 1/);
});

test('先推私有库存档，再按明确路径提交公开数据，推送成功后才请求部署，绝不强推', () => {
  const archive = indexOf('git add -- corp-activity');
  const publish = indexOf('git add -- src/_data/corpMonthly.json');
  assert.ok(archive > indexOf('corp-monthly.mjs run') && archive < publish);
  assert.match(steps[archive], /working-directory: kb/);
  assert.match(steps[publish], /git add -- src\/_data\/corpMonthly\.json 'src\/corps\/\*\/\*\.json'\n/);
  assert.ok(steps[publish].indexOf('git push') < steps[publish].indexOf('gh workflow run deploy.yml'));
  assert.doesNotMatch(corps, /--force|push -f|git add -A|git add \./);
});

test('构建与发布工作流仍不检出、不读取私有库', () => {
  const deploy = read('deploy.yml');
  assert.doesNotMatch(deploy, /KB_TOKEN|Knowledge-Base|path: kb/);
});
