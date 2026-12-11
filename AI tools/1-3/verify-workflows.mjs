import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const readJson = (name) => JSON.parse(read(name));
const node = (workflow, name) => {
  const result = workflow.nodes.find((item) => item.name === name);
  assert.ok(result, name);
  return result;
};
const run = (body, context) =>
  runInNewContext('(function () {\n' + body + '\n})()', context, { timeout: 1000 });
const expression = (value, row) => value.startsWith('={{')
  ? run('return (' + value.slice(3, -2) + ');', { $json: row })
  : value;
const branch = (workflow, name, input, row) => {
  const { conditions, combinator } = node(workflow, name).parameters.conditions;
  assert.equal(combinator, 'and');
  const passes = conditions.every(({ leftValue, rightValue, operator }) => {
    assert.equal(operator.type, 'string');
    const left = expression(leftValue, row);
    if (operator.operation === 'notEmpty') return left !== '';
    assert.equal(operator.operation, 'equals');
    return left === expression(rightValue, row);
  });
  const [target] = workflow.connections[name].main[passes ? 0 : 1];
  assert.equal(target.index, 0);
  const { parameters } = node(workflow, target.node);
  assert.equal(parameters.operation, 'append');
  const columns = Object.fromEntries(Object.entries(parameters.columns.value)
    .map(([key, value]) => [key, expression(value, row)]));
  assert.equal(parameters.sheetName.value, columns.판정, input);
  return columns;
};

const [header, ...rows] = read('샘플-변경로그.tsv').trimEnd()
  .split(/\r?\n/).map((line) => line.split('\t'));
const samples = Object.fromEntries(rows.map((cells) => [
  cells[0], Object.fromEntries(header.map((key, index) => [key, cells[index]])),
]));

const make = readJson('make-comparison.blueprint.json');
const n8n = readJson('n8n-comparison.json');
const [watch, set, router] = make.flow;
assert.equal(watch.module, 'google-sheets:watchRows');
assert.equal(set.mapper.value, '{{1.' + '\x60' + '0' + '\x60' + '}}');
assert.equal(node(n8n, '업데이트 행 감지').parameters.event, 'rowAdded');
assert.equal(node(n8n, '업데이트 행 감지').parameters.sheetName.value, '입력');
const addKey = node(n8n, '처리키 추가').parameters;
assert.equal(addKey.includeOtherFields, true);
const [keyAssignment] = addKey.assignments.assignments;

for (const [id, expected] of [['ZM-001', '검토 필요'], ['ZM-002', '일반 업데이트']]) {
  const row = samples[id];
  const cells = header.map((key) => row[key]);
  const readMakeValue = (value) => {
    const column = value.match(/^\{\{1\.\x60(\d+)\x60\}\}$/);
    if (column) return cells[Number(column[1])];
    return value === '{{2.처리키}}' ? cells[0] : value;
  };

  const matchedRoutes = router.routes.map(({ flow: [step] }) => step)
    .filter(({ filter }) => {
      const [[{ a, b, o }]] = filter.conditions;
      assert.ok(['text:equal', 'text:notequal'].includes(o));
      const equal = readMakeValue(a) === readMakeValue(b);
      return o === 'text:equal' ? equal : !equal;
    });
  assert.equal(matchedRoutes.length, 1, id);
  const [matched] = matchedRoutes;
  assert.equal(matched.mapper.sheetId, expected);

  const n8nResult = branch(n8n, '서버 대상 빌드 일치', id, {
    ...row, [keyAssignment.name]: expression(keyAssignment.value, row),
  });
  assert.equal(n8nResult.판정, expected);
  const outputColumns = ['처리키', '모드명', '서버빌드', '대상빌드', '판정'];
  assert.deepEqual(Object.keys(n8nResult), outputColumns);
  assert.deepEqual(Object.values(n8nResult),
    outputColumns.map((_, index) => readMakeValue(matched.mapper.values[index])));
}
console.log('Project 1: Make and n8n branch and five-field mapping match for 2/2 rows.');

const ai = readJson('n8n-zomboid-review.json');
const normal = { decision: 'NORMAL', summary: '표시 수정', reason: '메뉴 아이콘 변경' };
const inspect = { decision: 'REVIEW', summary: '변경', reason: '추가 확인 필요' };
const aiCases = [
  ['ZM-001', {}, normal, '검토 필요'],
  ['ZM-002', {}, normal, '일반 업데이트'],
  ['ZM-003', {}, inspect, '검토 필요'],
  ['ZM-004', {}, inspect, '검토 필요'],
  ['ZM-002', { 서버빌드: '', 대상빌드: '' }, normal, '검토 필요'],
  ['ZM-002', {}, { ...normal, reason: '   ' }, '검토 필요'],
  ['ZM-002', {}, { ...normal, summary: undefined }, '검토 필요'],
];
for (const [id, overrides, modelOutput, expected] of aiCases) {
  const sourceRow = { ...samples[id], ...overrides };
  const setFields = node(ai, '판정 필드 정리').parameters.assignments.assignments;
  const parsed = Object.fromEntries(setFields.map(({ name, value }) => [
    name,
    run('return (' + value.slice(3, -2) + ');', {
      $json: { text: modelOutput },
      $: () => ({ item: { json: sourceRow } }),
    }),
  ]));
  const result = branch(ai, '일반 업데이트 조건', id, parsed);
  assert.equal(result.update_id, id);
  assert.equal(result.판정, expected);
  assert.equal(result.AI판정코드, modelOutput.decision);
}
console.log('Project 2: 7/7 supplied AI responses classified as expected.');

const trial = readJson('n8n-version-range-trial.json');
const runCodeNode = (name, context) => run(node(trial, name).parameters.jsCode, context);
const versions = runCodeNode('가상 입력 10건', {}).map(({ json }) =>
  runCodeNode('의존 모드 버전 검사', { $json: json }));
assert.equal(runCodeNode('기대 결과 확인', { $input: { all: () => versions } }).length, 10);
console.log('Version range: 10/10 embedded Code-node fixtures match.');
console.log('Independent validation only. No n8n, Make, or Google Sheets service was called.');
