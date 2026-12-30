import type { Rule } from './engine.ts';
// Fictional fixtures only. Never publish as issuer terms.
export const demoCards = [
  {id:'everyday', name:'Everyday', tagline:'Every purchase', color:'#294639'},
  {id:'dining', name:'Dining', tagline:'Food and coffee', color:'#956D40'},
  {id:'online', name:'Online', tagline:'Digital purchases', color:'#435C83'}
] as const;
const base = {channel:'both' as const, effectiveFrom:'2020-01-01',source:'Fictional demo fixture',verified:false};
export const demoRules:Rule[] = [
  {...base,id:'everyday-base',cardId:'everyday',category:'all',rewardBps:200},
  {...base,id:'dining-base',cardId:'dining',category:'all',rewardBps:100},
  {...base,id:'dining-bonus',cardId:'dining',category:'dining',rewardBps:400},
  {...base,id:'online-base',cardId:'online',category:'all',rewardBps:100},
  {...base,id:'online-bonus',cardId:'online',category:'shopping',channel:'online',rewardBps:500},
];
