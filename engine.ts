// Pure, offline decision core. No IO, system clock, API keys or random values.
export type Channel = 'in_store' | 'online' | 'unknown';
export type Rule = {
  id: string; cardId: string; category: string; channel: Exclude<Channel,'unknown'> | 'both';
  rewardBps: number; // comparable cash-equivalent rate, verified conversion required upstream
  effectiveFrom: string; effectiveTo?: string;
  source: string; verified: boolean; excludedMerchants?: readonly string[];
  capRemainingMinor?: number | null; afterCapBps?: number;
};
export type Request = {
  cardIds: readonly string[]; merchantId: string; category: string; channel: Channel;
  date: string; amountMinor?: number; merchantConfidence: number; rulesetVersion: string;
  demo?: boolean;
};
export type Result =
  | { status: 'recommended'; cardId: string; valueBps: number; confidence: number; label: 'HIGH'|'MED'|'LOW'; ruleIds: string[]; rulesetVersion: string; reason: string; demo: boolean }
  | { status: 'insufficient_evidence' | 'confirmation_required'; reason: string };
const integer = (n: number) => Number.isSafeInteger(n) && n >= 0;
const normalize = (s: string) => s.toLowerCase().trim();
const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
const compare = (a:string,b:string) => a < b ? -1 : a > b ? 1 : 0;
const insufficient = (reason: string): Result => ({status:'insufficient_evidence', reason});
type Score = {cardId:string; value:bigint; bps:number; ruleId:string};
export function recommend(input: Request, allRules: readonly Rule[]): Result {
  if (!validDate(input.date) || !input.rulesetVersion || !integer(input.merchantConfidence) || input.merchantConfidence > 100 || (input.amountMinor !== undefined && (!integer(input.amountMinor) || input.amountMinor === 0))) return insufficient('Invalid purchase context.');
  if (!input.cardIds.length) return insufficient('Add a card to your wallet.');
  if (input.merchantConfidence < 80) return {status:'confirmation_required',reason:'Confirm the merchant or select a category first.'};
  const cards = [...new Set(input.cardIds)].sort(compare);
  const scores:Score[] = [];
  const amount = input.amountMinor;
  for (const cardId of cards) {
    const candidates = allRules.filter(r =>
      r.cardId === cardId && (r.category === input.category || r.category === 'all') &&
      validDate(r.effectiveFrom) && (!r.effectiveTo || validDate(r.effectiveTo)) &&
      r.effectiveFrom <= input.date && (!r.effectiveTo || r.effectiveTo >= input.date)
    );
    if (!candidates.length) return insufficient('A wallet card has no applicable verified rules.');
    if (candidates.some(r => !integer(r.rewardBps) || r.rewardBps > 10000 ||
      !r.source || (!input.demo && !r.verified) ||
      (r.capRemainingMinor !== undefined && r.capRemainingMinor !== null && !integer(r.capRemainingMinor)) ||
      (r.afterCapBps !== undefined && (!integer(r.afterCapBps) || r.afterCapBps > r.rewardBps)))) return insufficient('A wallet rule is incomplete or unverified.');
    const matches = candidates.filter(r => !r.excludedMerchants?.some(m => normalize(m) === normalize(input.merchantId)));
    if (input.channel === 'unknown' && matches.some(r => r.channel !== 'both')) return {status:'confirmation_required',reason:'Online and in-store rewards may differ. Confirm the channel.'};
    const applicable = matches.filter(r => r.channel === 'both' || r.channel === input.channel);
    const exact = applicable.filter(r => r.category === input.category);
    const selected = exact.length ? exact : applicable.filter(r => r.category === 'all');
    if (selected.length !== 1) return insufficient('Applicable rules are missing or overlap.');
    const rule = selected[0]!;
    if (rule.capRemainingMinor === null || (rule.capRemainingMinor !== undefined && amount === undefined)) return insufficient('A bonus cap may change the winner. Confirm remaining cap and purchase amount.');
    let value = BigInt(rule.rewardBps) * BigInt(amount ?? 1);
    if (rule.capRemainingMinor !== undefined && amount !== undefined && amount > rule.capRemainingMinor) {
      if (rule.afterCapBps === undefined) return insufficient('The post-cap reward rate is unknown.');
      value = BigInt(rule.capRemainingMinor) * BigInt(rule.rewardBps) + BigInt(amount - rule.capRemainingMinor) * BigInt(rule.afterCapBps);
    }
    scores.push({cardId, value, bps:Number(value / BigInt(amount ?? 1)), ruleId:rule.id});
  }
  scores.sort((a,b) => a.value === b.value ? compare(a.cardId,b.cardId) : a.value > b.value ? -1 : 1);
  const winner = scores[0]!;
  const tied = scores[1]?.value === winner.value;
  const confidence = Math.min(input.merchantConfidence, input.demo ? 60 : 100, tied ? 70 : 100);
  return {status:'recommended', cardId:winner.cardId, valueBps:winner.bps, confidence,
    label:confidence >= 80 ? 'HIGH' : confidence >= 50 ? 'MED' : 'LOW',
    ruleIds:scores.map(s=>s.ruleId), rulesetVersion:input.rulesetVersion,
    reason:tied ? 'Equal modeled value; stable card ID breaks the tie.' : 'Highest modeled comparable reward value for the confirmed context.',
    demo:!!input.demo};
}
