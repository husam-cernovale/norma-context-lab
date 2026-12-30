import assert from 'node:assert/strict';
import {prepare, serialize, tokenCount} from './norma.mjs';

const STOP = new Set('a an of to and or is are was were the in on at for from by what which who when where why how do does did can may should would could i we you it this that with about be as has have had please tell me و في على من الى إلى عن ما ماذا اين أين متى كيف هل كم هو هي هذا هذه الذي التي او أو ام أم ان أن'.split(' '));
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
const baselineTerms = s => new Set((normalize(s).match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 1 && !STOP.has(w)));
const noise = 'Visitor parking is available near the west entrance. '.repeat(80);

const cases = [
  {
    name: 'English synonym',
    question: 'How is reimbursement handled?',
    budget: 240,
    required: ['EN-POLICY'],
    blocks: [
      {id: 'EN-POLICY', text: 'Refund claim timing: file within five days.'},
      {id: 'EN-NOISE', text: noise}
    ]
  },
  {
    name: 'Arabic synonym',
    question: 'استرجاع',
    budget: 240,
    required: ['AR-POLICY'],
    blocks: [
      {id: 'AR-POLICY', text: 'استرداد المبلغ: يجب تقديم الطلب خلال خمسة أيام.'},
      {id: 'AR-NOISE', text: 'مواعيد الزيارات والاجتماعات في المبنى الشرقي. '.repeat(80)}
    ]
  },
  {
    name: 'English reference',
    question: 'What is the refund deadline?',
    budget: 240,
    required: ['EN-A', 'EN-B'],
    blocks: [
      {id: 'EN-A', text: 'Refund requests for damaged parcels: see [EN-B] for timing.'},
      {id: 'EN-B', text: 'File the report within five days of delivery.'},
      {id: 'EN-NOISE', text: noise}
    ]
  },
  {
    name: 'Arabic two-hop reference',
    question: 'ما سياسة الضمان للمنتج؟',
    budget: 260,
    required: ['AR-A', 'AR-B', 'AR-C'],
    blocks: [
      {id: 'AR-A', text: 'سياسة الجهاز مشروحة في المرجع AR-B.'},
      {id: 'AR-B', text: 'تفاصيل مدة التغطية راجع [AR-C].'},
      {id: 'AR-C', text: 'مدة التغطية سنتان من تاريخ الشراء.'},
      {id: 'AR-NOISE', text: 'مواعيد الزيارات والاجتماعات في المبنى الشرقي. '.repeat(80)}
    ]
  }
];

let requiredTotal = 0;
let baselineRetained = 0;
let revisedRetained = 0;
let baselineTokens = 0;
let revisedTokens = 0;

for (const item of cases) {
  const all = item.blocks;
  const fullTokens = tokenCount(serialize(item.question, '', all));
  const query = baselineTerms(item.question);
  const docTerms = all.map(block => baselineTerms(block.text));
  const candidates = all.filter((_, i) => [...docTerms[i]].some(term => query.has(term)));
  let baseline = candidates;
  if (fullTokens <= item.budget || !query.size || !candidates.length ||
      tokenCount(serialize(item.question, '', candidates)) > item.budget) {
    baseline = all;
  }

  const revised = prepare(item);
  const baselineIds = new Set(baseline.map(block => block.id));
  const revisedIds = new Set(revised.rows.filter(row => row.selected).map(row => row.id));
  const oldCount = item.required.filter(id => baselineIds.has(id)).length;
  const newCount = item.required.filter(id => revisedIds.has(id)).length;
  const oldContextTokens = tokenCount(serialize(item.question, '', baseline));

  requiredTotal += item.required.length;
  baselineRetained += oldCount;
  revisedRetained += newCount;
  baselineTokens += oldContextTokens;
  revisedTokens += revised.compactTokens;

  console.log(item.name + ': required ' + newCount + '/' + item.required.length + ', baseline ' + oldCount + '/' + item.required.length + '; context tokens ' + oldContextTokens + ' -> ' + revised.compactTokens);
}

assert.equal(requiredTotal, 7);
assert.equal(baselineRetained, 4);
assert.equal(revisedRetained, 7);
assert.equal(baselineTokens, 2396);
assert.equal(revisedTokens, 520);
console.log('Total required evidence ' + baselineRetained + '/' + requiredTotal + ' -> ' + revisedRetained + '/' + requiredTotal);
console.log('Total context tokens ' + baselineTokens + ' -> ' + revisedTokens + ' (' + ((baselineTokens - revisedTokens) / baselineTokens * 100).toFixed(2) + '% reduction)');
