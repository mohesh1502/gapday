'use strict';
const el=id=>document.getElementById(id);
const rupees=n=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN');
const fields={opening:'Opening cash',daily:'Daily costs',income:'Stipend',pay:'Pay day',rent:'Rent',due:'Rent day',lab:'Course fee',fee:'Fee day'};
for(const [k,title] of Object.entries(fields)){
 const day=['pay','due','fee'].includes(k);
 el('fields').insertAdjacentHTML('beforeend','<label>'+title+'<input type="number" required min="'+(day?1:0)+'" max="'+(day?28:999999)+'" id="'+k+'"></label>');
}
let state,mode='chart';
const p=()=>Object.fromEntries(Object.keys(sample).map(k=>[k,el(k).valueAsNumber]));
function graph(a,b){
 const vals=[0,...a.rows.map(x=>x.cash),...b.rows.map(x=>x.cash)];
 const lo=Math.min(...vals),hi=Math.max(1,...vals),w=Math.max(240,el('view').clientWidth),x=i=>12+i*(w-24)/27,y=v=>12+135*(hi-v)/(hi-lo);
 const path=(r,c,dash)=>'<polyline stroke="'+c+'" fill="none" stroke-width="3" stroke-linejoin="round" stroke-dasharray="'+dash+'" points="'+r.rows.map((r,i)=>x(i)+','+y(r.cash)).join(' ')+'"/>';
 return '<div class="legend"><span>– – On time</span><span>━ Scenario</span></div><svg class="graph" viewBox="0 0 '+w+' 182" role="img" aria-label="Daily cash, lowest scenario balance '+rupees(b.low)+' on day '+b.worst+'. See ledger for all values.">'+
 '<rect x="0" y="'+y(0)+'" width="'+w+'" height="'+(152-y(0))+'" fill="#fff0e7"/>'+
 [0,1,2,3].map(i=>'<path d="M0 '+(12+i*45)+'h'+w+'" stroke="#e4eae5"/>').join('')+
 '<path d="M0 '+y(0)+'h'+w+'" stroke="#6f7f78" stroke-dasharray="3 3"/>'+
 path(b,'#d95419','none')+path(a,'#087862','6 5')+
 '<circle cx="'+x(b.worst-1)+'" cy="'+y(b.low)+'" r="5" fill="#b3410e" stroke="white" stroke-width="2"/>'+
 [1,7,14,21,28].map(day=>'<text x="'+x(day-1)+'" y="172" font-size="11" text-anchor="middle" fill="#49635f">D'+day+'</text>').join('')+
 '<text x="3" y="'+(y(0)-4)+'" font-size="11" fill="#4f5f58">₹0</text></svg>';
}
function render(){
 const inputs=p();let data;
 try{data=compare(inputs)}catch(err){
  el('error').textContent='Enter whole rupees from 0 to 999999 and days from 1 to 28.';
  el('export').disabled=true;state=null;for(const k of ['results','view','fix'])el(k).replaceChildren();return;
 }
 state=data;el('error').textContent='';el('export').disabled=false;
 const {base,stress:s,next}=data;
 el('delay').textContent=inputs.late?'+'+inputs.late+' days':'On time';
 const card=(label,val,note,hot)=>'<div class="stat '+(hot?'hot':'')+'"><span>'+label+'</span><b>'+rupees(val)+'</b><em>'+note+'</em></div>';
 el('results').innerHTML=card('Cash shortfall',s.gap,s.negative?s.negative+' days below zero':'All days covered',s.gap>0)+card('Lowest balance',s.low,'Day '+s.worst)+card('Closing balance',s.end,inputs.pay+inputs.late>28?'Pay after day 28':'Day 28');
 el('chart').setAttribute('aria-pressed',mode==='chart');el('ledger').setAttribute('aria-pressed',mode==='ledger');
 if(mode==='chart')el('view').innerHTML=graph(base,s);
 else{
  el('view').innerHTML='<div class="scroll" tabindex="0"><table aria-label="Daily amounts in whole rupees"><thead><tr><th>Day</th><th>In</th><th>Costs</th><th>On time</th><th>Scenario</th></tr></thead><tbody>'+s.rows.map((r,i)=>'<tr class="'+(r.cash<0?'debit':'')+'">'+[r.d,r.credit,r.spend+r.rent+r.fee,base.rows[i].cash,r.cash].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const list=el('view').firstChild;list.scrollTop=Math.max(0,s.worst-4)*list.querySelector('td').offsetHeight;
 }
 const text=next?['Try rent on day '+next,'Earliest later date that covers all 28 days. Requires landlord agreement.']:s.gap?['Changing rent day alone cannot close this gap','Extra opening cash needed at this timing: '+rupees(s.gap)+'.']:['Every day is covered','The lowest closing balance is '+rupees(s.low)+' on day '+s.worst+'.'];
 el('fix').innerHTML='<div><h2>'+text[0]+'</h2><p>'+text[1]+'</p></div>'+(next?'<button id="apply">Try day '+next+' →</button>':'');
 if(next)el('apply').onclick=()=>{el('due').value=next;render();el('due').focus({preventScroll:true})};
}
function reset(){for(const [k,v] of Object.entries(sample))el(k).value=v;mode='chart';render()}
for(const k of Object.keys(sample))el(k).oninput=render;
for(const id of ['chart','ledger'])el(id).onclick=()=>{mode=id;render()};
el('export').onclick=()=>{
 if(!state)return;
 const data=['day,income,rent,course_fee,daily_cost,on_time_balance,scenario_balance',...state.stress.rows.map((r,i)=>[r.d,r.credit,r.rent,r.fee,r.spend,state.base.rows[i].cash,r.cash].join(','))];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data.join('\r\n')],{type:'text/csv'}));a.download='gapday.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
};
el('reset').onclick=reset;window.onresize=render;reset();
