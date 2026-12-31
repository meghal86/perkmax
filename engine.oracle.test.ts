import test from 'node:test';
import assert from 'node:assert/strict';
import { recommend, type Request, type Rule } from './engine.ts';

// Synthetic fixtures only: this suite does not validate real issuer terms.
const context: Request = {
  cardIds: ['b', 'a'], merchantId: 'fixture-store', category: 'dining',
  channel: 'in_store', date: '2027-01-01', merchantConfidence: 100,
  rulesetVersion: 'oracle-fixture-v1', demo: true,
};
const fixture = (cardId: string, rewardBps: number, extra: Partial<Rule> = {}): Rule => ({
  id: cardId + '-base', cardId, category: 'all', channel: 'both',
  rewardBps, effectiveFrom: '2020-01-01', source: 'Synthetic oracle fixture',
  verified: false, ...extra,
});

test('oracle: 2,000+ small exact arithmetic cases across spend and cap boundaries', () => {
  let scenarios = 0;
  for (const amount of [1, 2, 49, 50, 51, 99, 100, 101, 999, 1000, 1001]) {
    for (const cap of [0, 1, 49, 50, 100, 1000]) {
      for (const rate of [100, 200, 350, 500]) {
        for (const competitor of [100, 150, 200, 400]) {
          for (const postCap of [0, 100]) {
            const rates = [
              fixture('a', rate, {capRemainingMinor: cap, afterCapBps: postCap}),
              fixture('b', competitor),
            ];
            // Per-minor-unit summation is deliberately independent of engine formula.
            let aValue = 0;
            for (let unit = 1; unit <= amount; unit++) aValue += unit <= cap ? rate : postCap;
            const bValue = competitor * amount;
            const expected = aValue >= bValue ? 'a' : 'b';
            const result = recommend({...context, amountMinor: amount}, rates);
            assert.equal(result.status, 'recommended');
            if (result.status !== 'recommended') throw new Error('unexpected abstention');
            assert.equal(result.cardId, expected);
            assert.equal(result.valueBps, Math.floor(Math.max(aValue, bValue) / amount));
            assert.ok(result.confidence <= 60);
            assert.deepEqual(result, recommend({...context, cardIds: ['a', 'b', 'a'], amountMinor: amount}, [...rates].reverse()));
            scenarios++;
          }
        }
      }
    }
  }
  assert.equal(scenarios, 2112);
});

test('oracle: inclusive effective date boundaries and future rule exclusion', () => {
  const rules = [
    fixture('a', 100),
    fixture('a', 500, {id:'a-bonus', category:'dining', effectiveFrom:'2027-01-01', effectiveTo:'2027-01-31'}),
    fixture('b', 200),
  ];
  for (const [date, card] of [['2026-12-31','b'], ['2027-01-01','a'], ['2027-01-31','a'], ['2027-02-01','b']]) {
    const result = recommend({...context,date}, rules);
    assert.equal(result.status === 'recommended' && result.cardId, card);
  }
});

test('oracle: incomplete competing evidence cannot establish a winner', () => {
  const base = fixture('a', 500);
  const other = fixture('b', 100);
  for (const rules of [[base], [base, {...other, capRemainingMinor:null}], [base, {...other, rewardBps:NaN}], [base, {...other, source:''}], [base, other, {...other,id:'other-overlap'}]]) {
    assert.equal(recommend(context, rules).status, 'insufficient_evidence');
  }
  assert.equal(recommend({...context,demo:false}, [base,other]).status, 'insufficient_evidence');
});

test('oracle: invalid amounts and unreliable merchant certainty never produce a winner', () => {
  const rules = [fixture('a', 500), fixture('b', 100)];
  for (const amountMinor of [0,-1,0.1,NaN,Infinity,Number.MAX_SAFE_INTEGER+1]) {
    assert.equal(recommend({...context,amountMinor},rules).status, 'insufficient_evidence');
  }
  for (const merchantConfidence of [0,49,50,79]) {
    assert.equal(recommend({...context,merchantConfidence},rules).status, 'confirmation_required');
  }
});
