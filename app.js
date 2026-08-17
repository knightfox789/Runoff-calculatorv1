const D = window.CGWB_DATA;
const C = window.RunoffCalc;
const STORAGE_KEY = 'cgwb-runoff-tool-v1';

const defaultState = () => ({
  common:{areaKm2:5,eventRain:100,annualRain:900,antecedentRain:2,season:'Growing',soilRegime:'General / non-black soil'},
  cnZones:[
    {area:2,landUse:'Row Crops',treatment:'Straight Row',condition:'Good',soilGroup:'B'},
    {area:3,landUse:'Pasture or Range',treatment:'-',condition:'Fair',soilGroup:'B'}
  ],
  coefficient:{areaType:'Parks, farms, Pastures',K:0.20},
  barlow:{class:'C',nature:'Heavy'},
  strange:{rain:50,groundState:'Damp',adjustment:0},
  peak:{lengthM:1950,elevationM:11.7,
    zones:[
      {area:2,landUse:'Agricultural land',slopeRange:'0-5',soilType:'Sandy Loam',cOverride:0.2},
      {area:3,landUse:'Agricultural land',slopeRange:'0-5',soilType:'Loam / Loam Clay',cOverride:0.7}
    ],
    rainfall:D.rainfallExample.map(([duration,depth])=>({duration,depth})),
    dickensIndex:3,ryvesIndex:2
  }
});

let state = loadState();
let latest = {};

function loadState(){
  try { const raw=localStorage.getItem(STORAGE_KEY); return raw ? {...defaultState(),...JSON.parse(raw)} : defaultState(); }
  catch { return defaultState(); }
}
function saveState(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
function fmt(v,d=2){ return Number.isFinite(v)?new Intl.NumberFormat(undefined,{maximumFractionDigits:d}).format(v):'—'; }
function unique(arr){ return [...new Set(arr)]; }
function htmlEscape(s){ return String(s??'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m])); }
function optionList(values,selected){ return values.map(v=>`<option ${String(v)===String(selected)?'selected':''}>${htmlEscape(v)}</option>`).join(''); }
function resultBox(label,value,unit='',cls=''){ return `<div class="result-box ${cls}"><span>${label}</span><strong>${value}</strong>${unit?`<span>${unit}</span>`:''}</div>`; }

function bindValue(id,obj,key,type='number'){
  const el=document.getElementById(id); if(!el)return;
  el.value=obj[key];
  el.addEventListener('input',()=>{obj[key]=type==='number'?Number(el.value):el.value;recalculate();});
  if(el.tagName==='SELECT') el.addEventListener('change',()=>{obj[key]=el.value;recalculate();});
}

function initTabs(){
  document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
    btn.classList.add('active');document.getElementById(btn.dataset.tab).classList.add('active');
  }));
}

function initStaticInputs(){
  bindValue('areaKm2',state.common,'areaKm2'); bindValue('eventRain',state.common,'eventRain'); bindValue('annualRain',state.common,'annualRain'); bindValue('antecedentRain',state.common,'antecedentRain'); bindValue('season',state.common,'season','text'); bindValue('soilRegime',state.common,'soilRegime','text');
  bindValue('coeffK',state.coefficient,'K'); bindValue('strangeRain',state.strange,'rain'); bindValue('strangeAdjust',state.strange,'adjustment'); bindValue('lengthM',state.peak,'lengthM'); bindValue('elevationM',state.peak,'elevationM');
  const coeffArea=document.getElementById('coeffAreaType'); coeffArea.innerHTML=optionList(Object.keys(D.coefficientAreas),state.coefficient.areaType); coeffArea.addEventListener('change',()=>{state.coefficient.areaType=coeffArea.value; const [lo,hi]=D.coefficientAreas[coeffArea.value]; state.coefficient.K=(lo+hi)/2; document.getElementById('coeffK').value=state.coefficient.K; recalculate();});
  const bc=document.getElementById('barlowClass'); bc.innerHTML=optionList(Object.keys(D.barlowClasses),state.barlow.class); bc.addEventListener('change',()=>{state.barlow.class=bc.value;recalculate();});
  const bn=document.getElementById('barlowNature'); bn.value=state.barlow.nature; bn.addEventListener('change',()=>{state.barlow.nature=bn.value;recalculate();});
  const gs=document.getElementById('groundState'); gs.value=state.strange.groundState; gs.addEventListener('change',()=>{state.strange.groundState=gs.value;recalculate();});
  const dr=document.getElementById('dickensRegion'); dr.innerHTML=D.peakConstants.dickens.map((x,i)=>`<option value="${i}" ${i===state.peak.dickensIndex?'selected':''}>${x[0]} — Cd ${x[1]}</option>`).join(''); dr.addEventListener('change',()=>{state.peak.dickensIndex=Number(dr.value);recalculate();});
  const rr=document.getElementById('ryvesRegion'); rr.innerHTML=D.peakConstants.ryves.map((x,i)=>`<option value="${i}" ${i===state.peak.ryvesIndex?'selected':''}>${x[0]} — Cr ${x[1]}</option>`).join(''); rr.addEventListener('change',()=>{state.peak.ryvesIndex=Number(rr.value);recalculate();});
}

function renderCnTable(){
  const body=document.querySelector('#cnTable tbody'); const landUses=unique(D.cnRows.map(r=>r[0]));
  body.innerHTML=state.cnZones.map((z,i)=>`<tr data-i="${i}">
    <td><input data-k="area" type="number" min="0" step="0.01" value="${z.area??''}"></td>
    <td><select data-k="landUse">${optionList(landUses,z.landUse)}</select></td>
    <td><select data-k="treatment"></select></td><td><select data-k="condition"></select></td>
    <td><select data-k="soilGroup">${optionList(['A','B','C','D'],z.soilGroup)}</select></td>
    <td class="auto-value cn-auto">—</td><td><button class="delete-row" data-delete>Remove</button></td></tr>`).join('');
  [...body.querySelectorAll('tr')].forEach(tr=>{
    const i=Number(tr.dataset.i), z=state.cnZones[i];
    const tSel=tr.querySelector('[data-k="treatment"]'); const cSel=tr.querySelector('[data-k="condition"]');
    const refreshDeps=()=>{
      const rows=D.cnRows.filter(r=>r[0]===z.landUse); const treatments=unique(rows.map(r=>r[1])); if(!treatments.includes(z.treatment))z.treatment=treatments[0];
      tSel.innerHTML=optionList(treatments,z.treatment); const conds=unique(rows.filter(r=>r[1]===z.treatment).map(r=>r[2])); if(!conds.includes(z.condition))z.condition=conds[0]; cSel.innerHTML=optionList(conds,z.condition);
    }; refreshDeps();
    tr.querySelectorAll('input,select').forEach(el=>el.addEventListener('change',()=>{ const k=el.dataset.k; z[k]=el.type==='number'?Number(el.value):el.value; if(k==='landUse'||k==='treatment')refreshDeps(); renderCnTable();recalculate(); }));
    tr.querySelector('[data-delete]').addEventListener('click',()=>{state.cnZones.splice(i,1);renderCnTable();recalculate();});
  });
  document.getElementById('addCnRow').onclick=()=>{state.cnZones.push({area:1,landUse:'Row Crops',treatment:'Straight Row',condition:'Good',soilGroup:'B'});renderCnTable();recalculate();};
}

function renderRationalTable(){
  const body=document.querySelector('#rationalTable tbody'), lands=unique(D.rationalC.map(r=>r[0])), slopes=unique(D.rationalC.map(r=>r[1])), soils=unique(D.rationalC.map(r=>r[2]));
  body.innerHTML=state.peak.zones.map((z,i)=>`<tr data-i="${i}">
    <td><input data-k="area" type="number" min="0" step="0.01" value="${z.area??''}"></td>
    <td><select data-k="landUse">${optionList(lands,z.landUse)}</select></td><td><select data-k="slopeRange">${optionList(slopes,z.slopeRange)}</select></td><td><select data-k="soilType">${optionList(soils,z.soilType)}</select></td>
    <td class="auto-value">${fmt(C.rationalCValue(D,z.landUse,z.slopeRange,z.soilType),2)}</td><td><input data-k="cOverride" type="number" min="0" max="1" step="0.01" value="${z.cOverride??''}" placeholder="optional"></td>
    <td class="auto-value">${fmt(Number.isFinite(Number(z.cOverride))?Number(z.cOverride):C.rationalCValue(D,z.landUse,z.slopeRange,z.soilType),2)}</td><td><button class="delete-row" data-delete>Remove</button></td></tr>`).join('');
  [...body.querySelectorAll('tr')].forEach(tr=>{const i=Number(tr.dataset.i),z=state.peak.zones[i];tr.querySelectorAll('input,select').forEach(el=>el.addEventListener('change',()=>{const k=el.dataset.k;z[k]=el.type==='number'?(el.value===''?null:Number(el.value)):el.value;renderRationalTable();recalculate();}));tr.querySelector('[data-delete]').addEventListener('click',()=>{state.peak.zones.splice(i,1);renderRationalTable();recalculate();});});
  document.getElementById('addRationalRow').onclick=()=>{state.peak.zones.push({area:1,landUse:'Agricultural land',slopeRange:'0-5',soilType:'Sandy Loam',cOverride:null});renderRationalTable();recalculate();};
}

function renderRainTable(){
  const body=document.querySelector('#rainfallTable tbody');
  body.innerHTML=state.peak.rainfall.map((r,i)=>`<tr data-i="${i}"><td><input data-k="duration" type="number" min="0" step="1" value="${r.duration??''}"></td><td><input data-k="depth" type="number" min="0" step="0.1" value="${r.depth??''}"></td><td><button class="delete-row" data-delete>Remove</button></td></tr>`).join('');
  [...body.querySelectorAll('tr')].forEach(tr=>{const i=Number(tr.dataset.i),r=state.peak.rainfall[i];tr.querySelectorAll('input').forEach(el=>el.addEventListener('change',()=>{r[el.dataset.k]=Number(el.value);recalculate();}));tr.querySelector('[data-delete]').addEventListener('click',()=>{state.peak.rainfall.splice(i,1);renderRainTable();recalculate();});});
  document.getElementById('addRainRow').onclick=()=>{const last=state.peak.rainfall[state.peak.rainfall.length-1]||{duration:0,depth:0};state.peak.rainfall.push({duration:last.duration+10,depth:last.depth});renderRainTable();recalculate();};
}

function renderReferences(){
  document.getElementById('rationalRef').innerHTML=`<table><thead><tr><th>Land use</th><th>Slope %</th><th>Soil type</th><th>C</th></tr></thead><tbody>${D.rationalC.map(r=>`<tr>${r.map(x=>`<td>${htmlEscape(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  document.getElementById('cnRef').innerHTML=`<table><thead><tr><th>Land use / cover</th><th>Treatment</th><th>Condition</th><th>CN A</th><th>CN B</th><th>CN C</th><th>CN D</th></tr></thead><tbody>${D.cnRows.map(r=>`<tr>${r.map(x=>`<td>${htmlEscape(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function renderChart(id,items,unit){
  const el=document.getElementById(id); const valid=items.filter(x=>Number.isFinite(x.value)); if(!valid.length){el.innerHTML='<div class="empty-chart">No calculable values yet.</div>';return;}
  const max=Math.max(...valid.map(x=>x.value),0.000001); el.innerHTML=valid.map(x=>`<div class="bar-row"><div class="bar-label">${htmlEscape(x.label)}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(1,x.value/max*100)}%"></div></div><div class="bar-value">${fmt(x.value,2)} ${unit}</div></div>`).join('');
}

function recalculate(){
  const amc=C.calcAMC(state.common.antecedentRain,state.common.season); document.getElementById('amcOut').textContent=amc||'—';
  const cn=C.cnRunoff({data:D,rainfallMm:state.common.eventRain,zones:state.cnZones,soilRegime:state.common.soilRegime,amc});
  const coeff=C.coefficientRunoff({data:D,rainfallMm:state.common.eventRain,areaKm2:state.common.areaKm2,areaType:state.coefficient.areaType,K:state.coefficient.K});
  const barlow=C.barlowRunoff({data:D,rainfallMm:state.common.eventRain,areaKm2:state.common.areaKm2,catchmentClass:state.barlow.class,rainfallNature:state.barlow.nature});
  const strange=C.strangeRunoff({data:D,dailyRainfallMm:state.strange.rain,areaKm2:state.common.areaKm2,groundState:state.strange.groundState,adjustmentPct:state.strange.adjustment});
  const binnie=C.binnieRunoff({data:D,annualRainfallMm:state.common.annualRain,areaKm2:state.common.areaKm2});
  const rational=C.rationalPeak({data:D,lengthM:state.peak.lengthM,elevationDiffM:state.peak.elevationM,rainfallPairs:state.peak.rainfall.map(r=>[r.duration,r.depth]),zones:state.peak.zones});
  const dickens=D.peakConstants.dickens[state.peak.dickensIndex]?.[1], ryves=D.peakConstants.ryves[state.peak.ryvesIndex]?.[1];
  const empirical=C.empiricalPeaks({areaKm2:rational.area||state.common.areaKm2,dickensCd:dickens,ryvesCr:ryves});
  latest={amc,cn,coeff,barlow,strange,binnie,rational,empirical};

  document.querySelectorAll('.cn-auto').forEach((cell,i)=>{const z=state.cnZones[i];cell.textContent=fmt(C.cnValue(D,z.landUse,z.treatment,z.condition,z.soilGroup),0);});
  document.getElementById('cnResults').innerHTML=resultBox('Weighted CN',fmt(cn.weightedCN,2))+resultBox('S',fmt(cn.S,2),'mm')+resultBox('Initial abstraction Ia',fmt(cn.Ia,2),'mm')+resultBox('Runoff depth',fmt(cn.depth,2),'mm')+resultBox('Runoff volume',fmt(cn.volume,0),'m³')+resultBox('CN zone area',fmt(cn.area,2),'km²');
  document.getElementById('coeffResults').innerHTML=resultBox('Reference K range',`${fmt(coeff.range[0],2)} – ${fmt(coeff.range[1],2)}`)+resultBox('Selected K',fmt(coeff.K,2),'',coeff.inRange?'good':'warn')+resultBox('Runoff depth',fmt(coeff.depth,2),'mm')+resultBox('Runoff volume',fmt(coeff.volume,0),'m³');
  document.getElementById('barlowDescription').textContent=D.barlowClasses[state.barlow.class].description;
  document.getElementById('barlowResults').innerHTML=resultBox('Runoff %',fmt(barlow.percent,1),'%')+resultBox('Runoff depth',fmt(barlow.depth,2),'mm')+resultBox('Runoff volume',fmt(barlow.volume,0),'m³');
  document.getElementById('strangeResults').innerHTML=resultBox('Interpolated runoff %',fmt(strange.percent,2),'%')+resultBox('Adjusted runoff depth',fmt(strange.depth,2),'mm')+resultBox('Runoff volume',fmt(strange.volume,0),'m³');
  document.getElementById('binnieResults').innerHTML=resultBox('Interpolated runoff %',fmt(binnie.percent,2),'%')+resultBox('Annual runoff depth',fmt(binnie.depth,2),'mm')+resultBox('Annual runoff volume',fmt(binnie.volume,0),'m³');
  document.getElementById('rationalResults').innerHTML=resultBox('Catchment slope',fmt(rational.slope,5))+resultBox('Time of concentration Tc',fmt(rational.Tc,2),'min')+resultBox('Rainfall depth at Tc',fmt(rational.rainfallDepth,2),'mm')+resultBox('Rainfall intensity I',fmt(rational.intensity,2),'mm/h')+resultBox('Weighted C',fmt(rational.weightedC,3))+resultBox('Peak runoff Qp',fmt(rational.peak,3),'m³/s');
  document.getElementById('empiricalResults').innerHTML=resultBox('Dickens',fmt(empirical.dickens,3),'m³/s')+resultBox('Ryves',fmt(empirical.ryves,3),'m³/s')+resultBox('Ingle',fmt(empirical.ingle,3),'m³/s');

  document.getElementById('kpiGrid').innerHTML=[
    ['Peak runoff — Rational',rational.peak,'m³/s'],['Event volume — CN',cn.volume,'m³'],['Event volume — Coefficient',coeff.volume,'m³'],['Event volume — Barlow',barlow.volume,'m³'],['Event volume — Strange',strange.volume,'m³'],['Annual volume — Binnie',binnie.volume,'m³'],['Weighted CN',cn.weightedCN,''],['AMC',amc,null]
  ].map(([label,value,unit])=>`<div class="kpi"><div class="label">${label}</div><div class="value">${typeof value==='string'?value:fmt(value,unit==='m³'?0:3)}</div>${unit?`<div class="unit">${unit}</div>`:''}</div>`).join('');

  renderChart('volumeChart',[{label:'CN',value:cn.volume},{label:'Coefficient',value:coeff.volume},{label:'Barlow',value:barlow.volume},{label:'Strange',value:strange.volume}],'m³');
  renderChart('peakChart',[{label:'Rational',value:rational.peak},{label:'Dickens',value:empirical.dickens},{label:'Ryves',value:empirical.ryves},{label:'Ingle',value:empirical.ingle}],'m³/s');

  const warnings=[];
  if(cn.area && Math.abs(cn.area-state.common.areaKm2)>0.001) warnings.push(`CN subcatchment area (${fmt(cn.area,2)} km²) differs from common catchment area (${fmt(state.common.areaKm2,2)} km²). CN volume uses the CN-zone area.`);
  if(rational.area && Math.abs(rational.area-state.common.areaKm2)>0.001) warnings.push(`Rational subcatchment area (${fmt(rational.area,2)} km²) differs from the common catchment area. Rational peak uses the Rational-zone area.`);
  if(binnie.percent===null) warnings.push('Binnie annual rainfall is outside the manual table range of 500–1100 mm.');
  if(strange.percent===null) warnings.push('Strange method input is outside the available table range/state combination.');
  document.getElementById('dashboardWarnings').innerHTML=warnings.map(w=>`<div class="warning">${w}</div>`).join('');
  const pw=[]; if(rational.clampedRainfall)pw.push('Time of concentration is outside the entered rainfall-duration range; the calculator used the nearest endpoint. Add site-specific rainfall data covering Tc.');
  if(rational.area===0)pw.push('Add at least one Rational subcatchment with area and C.'); document.getElementById('peakWarnings').innerHTML=pw.map(w=>`<div class="warning">${w}</div>`).join('');
  saveState();
}

function exportCsv(){
  const rows=[['Metric','Value','Unit'],['AMC',latest.amc||'',''],['CN runoff depth',latest.cn.depth??'','mm'],['CN runoff volume',latest.cn.volume??'','m3'],['Coefficient runoff depth',latest.coeff.depth??'','mm'],['Coefficient runoff volume',latest.coeff.volume??'','m3'],['Barlow runoff depth',latest.barlow.depth??'','mm'],['Barlow runoff volume',latest.barlow.volume??'','m3'],['Strange runoff depth',latest.strange.depth??'','mm'],['Strange runoff volume',latest.strange.volume??'','m3'],['Binnie annual runoff depth',latest.binnie.depth??'','mm'],['Binnie annual runoff volume',latest.binnie.volume??'','m3'],['Rational peak runoff',latest.rational.peak??'','m3/s'],['Dickens peak runoff',latest.empirical.dickens??'','m3/s'],['Ryves peak runoff',latest.empirical.ryves??'','m3/s'],['Ingle peak runoff',latest.empirical.ingle??'','m3/s']];
  const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n'); const blob=new Blob([csv],{type:'text/csv'}); const url=URL.createObjectURL(blob); const a=document.createElement('a');a.href=url;a.download='runoff-results.csv';a.click();URL.revokeObjectURL(url);
}

function loadManualExample(){state=defaultState();localStorage.removeItem(STORAGE_KEY);location.reload();}
function resetAll(){if(confirm('Reset all inputs to the default calculator example?'))loadManualExample();}

function init(){
  initTabs();initStaticInputs();renderCnTable();renderRationalTable();renderRainTable();renderReferences();
  document.getElementById('exportBtn').onclick=exportCsv;document.getElementById('manualExampleBtn').onclick=loadManualExample;document.getElementById('resetBtn').onclick=resetAll;recalculate();
}
document.addEventListener('DOMContentLoaded',init);
