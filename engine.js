'use strict';
const sample={opening:6500,income:9000,pay:8,rent:5500,due:10,daily:180,lab:1200,fee:19,late:5};
function plan(p,delay=p.late,due=p.due){
 for(const k of Object.keys(sample)){
  const day=['pay','due','fee'].includes(k);
  if(!Number.isSafeInteger(p[k])||p[k]<(day?1:0)||p[k]>(day?28:k==='late'?14:999999))throw RangeError(k);
 }
 if(!Number.isInteger(delay)||delay<0||delay>14||!Number.isInteger(due)||due<1||due>28)throw RangeError('date');
 let cash=p.opening, rows=[], low=Infinity, worst=0;
 for(let d=1;d<=28;d++){
  const credit=d===p.pay+delay?p.income:0, rent=d===due?p.rent:0, fee=d===p.fee?p.lab:0;
  cash+=credit-rent-fee-p.daily;
  if(cash<low){low=cash;worst=d}
  rows.push({d,credit,rent,fee,spend:p.daily,cash});
 }
 return {rows,low,worst,end:cash,gap:Math.max(0,-low),negative:rows.filter(r=>r.cash<0).length};
}
function compare(p){
 const base=plan(p,0),stress=plan(p);
 let next=null;
 if(stress.gap)for(let d=p.due+1;d<=28;d++){
  if(plan(p,p.late,d).gap===0){next=d;break}
 }
 return {base,stress,next};
}
if(typeof module!=='undefined')module.exports={sample,plan,compare};
