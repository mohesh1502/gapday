const {sample:p,plan,compare}=require('./engine.js'),test=require('node:test'),a=require('node:assert/strict');
test('original schedule',()=>a.equal(plan(p,0).low,3760));
test('late by five days',()=>{const s=plan(p);a.equal(s.gap,1160);a.equal(s.worst,12);a.equal(s.negative,3);a.equal(s.end,3760)});
test('earliest feasible date',()=>{a.equal(compare(p).next,13);a.equal(plan(p,5,13).gap,0);a.ok(plan(p,5,12).gap>0)});
test('missed payment beyond horizon',()=>a.equal(plan({...p,pay:28}).end,-5240));
test('no solution from rent alone',()=>a.equal(compare({...p,opening:0}).next,null));
test('invalid inputs fail closed',()=>{for(const value of [NaN,1.1,-1,1e6,Infinity,'5'])a.throws(()=>plan({...p,daily:value}));for(const due of [0,29])a.throws(()=>plan({...p,due}))});
test('same-day credit first',()=>a.equal(plan({...p,due:13}).low,3760));
test('ledger invariants across 420 runs',()=>{for(let pay=1;pay<=28;pay++)for(let late=0;late<=14;late++){let q={...p,pay,late},s=plan(q);a.equal(s.end,p.opening+(pay+late<=28?p.income:0)-p.lab-p.rent-28*p.daily);a.equal(s.low,Math.min(...s.rows.map(r=>r.cash)))}});
