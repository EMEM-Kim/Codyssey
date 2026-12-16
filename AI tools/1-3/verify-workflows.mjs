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
const expression = (value, row, context = {}) => value.startsWith('={{')
  ? run('return (' + value.slice(3, -2) + ');', { $json: row, ...context })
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


const reviewEmail = node(ai, '검토 필요 메일 발송');
assert.deepEqual(ai.connections['검토 필요 기록'].main, [[{
  node: reviewEmail.name, type: 'main', index: 0,
}]]);
assert.equal(ai.connections['일반 업데이트 기록'], undefined);
assert.equal(reviewEmail.type, 'n8n-nodes-base.emailSend');
assert.equal(reviewEmail.parameters.emailFormat, 'text');
const reviewRow = {
  ...samples['ZM-003'], AI판정코드: 'REVIEW', AI요약: '저장 데이터 변환',
  AI근거: '기존 월드 변환 필요', 변경로그: 'RAW_CHANGELOG_SENTINEL',
};
const reviewContext = {
  $: (name) => {
    assert.equal(name, '판정 필드 정리');
    return { item: { json: reviewRow } };
  },
};
const reviewText = expression(reviewEmail.parameters.text, {}, reviewContext);
for (const value of ['ZM-003', reviewRow.모드명, 'B42', '저장 데이터 변환', '기존 월드 변환 필요']) {
  assert.ok(reviewText.includes(value), value);
}
assert.ok(!reviewText.includes('RAW_CHANGELOG_SENTINEL'));
reviewRow.서버빌드 = 'B41';
assert.ok(expression(reviewEmail.parameters.text, {}, reviewContext).includes('빌드가 일치하지 않습니다'));
reviewRow.서버빌드 = '';
reviewRow.AI요약 = '';
const missingReviewText = expression(reviewEmail.parameters.text, {}, reviewContext);
assert.ok(missingReviewText.includes('게임 빌드 정보가 비어 있습니다'));
assert.ok(missingReviewText.includes('AI 요약 · 미제공'));

const errorMail = readJson('n8n-zomboid-error-email.json');
const summaries = node(errorMail, '실패 내용 요약').parameters.assignments.assignments;
const failureEmail = node(errorMail, '실패 메일 발송');
assert.equal(node(errorMail, '자동 실행 오류 감지').type, 'n8n-nodes-base.errorTrigger');
assert.equal(errorMail.connections['자동 실행 오류 감지'].main[0][0].node, '실패 내용 요약');
assert.equal(errorMail.connections['실패 내용 요약'].main[0][0].node, failureEmail.name);
assert.equal(failureEmail.type, 'n8n-nodes-base.emailSend');
assert.equal(failureEmail.parameters.emailFormat, 'text');
assert.equal(errorMail.active, false);
for (const mail of [reviewEmail, failureEmail]) {
  assert.match(mail.parameters.fromEmail, /@example\.invalid$/);
  assert.match(mail.parameters.toEmail, /@example\.invalid$/);
  assert.equal(mail.credentials, undefined);
}
const failures = [
  [{ execution: { id: '54', lastNodeExecuted: 'AI 업데이트 검토', error: { httpCode: '429' } } }, '요청 한도'],
  [{ execution: { id: '55', lastNodeExecuted: '검토 필요 기록', error: { code: 'ETIMEDOUT' } } }, '시간이 초과'],
  [{ execution: { id: '56', error: { statusCode: 503 } } }, '서버 오류'],
  [{ execution: { id: '57', error: { message: 'JSON validation error' } } }, '형식 또는 필수 필드'],
  [{ trigger: { error: { node: { name: '업데이트 행 감지' }, cause: { message: 'invalid_grant' } } } }, '인증 또는 접근 권한'],
  [{ trigger: { error: { node: { name: '업데이트 행 감지' } } } }, '트리거에서 오류'],
  [{ execution: { id: '58', lastNodeExecuted: '검토 필요 메일 발송', error: {} } }, '시트에 기록됐으나'],
  [{ execution: { id: '59', lastNodeExecuted: '검토 필요 기록', error: { message: 'RAW_ERROR_SENTINEL' } } }, '상세 원인'],
];
for (const [event, expected] of failures) {
  const fields = Object.fromEntries(summaries.map(({ name, value }) => [name, expression(value, {
    workflow: { name: ai.name }, ...event,
  })]));
  const body = expression(failureEmail.parameters.text, fields);
  assert.ok(body.includes(expected), expected);
  assert.ok(body.includes(ai.name));
  assert.ok(body.includes(event.execution?.id ?? '미생성'));
  if (event.trigger) assert.ok(body.includes('업데이트 행 감지'));
  assert.ok(!body.includes('RAW_ERROR_SENTINEL'));
}
console.log('Email: review route, 3 review bodies, and 8 failure bodies verified.');

const trial = readJson('n8n-version-range-trial.json');
const runCodeNode = (name, context) => run(node(trial, name).parameters.jsCode, context);
const versions = runCodeNode('가상 입력 10건', {}).map(({ json }) =>
  runCodeNode('의존 모드 버전 검사', { $json: json }));
assert.equal(runCodeNode('기대 결과 확인', { $input: { all: () => versions } }).length, 10);
console.log('Version range: 10/10 embedded Code-node fixtures match.');
console.log('Independent validation only. No n8n, Make, Google Sheets, or SMTP service was called.');
