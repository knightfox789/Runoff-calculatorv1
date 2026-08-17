(() => {
  'use strict';
  const D = window.CGWB_DATA;
  const C = window.RunoffCalc;
  const $ = (id) => document.getElementById(id);
  const num = (id) => {
    const v = Number($(id)?.value);
    return Number.isFinite(v) ? v : null;
  };
  const fmt = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString(undefined, {maximumFractionDigits:d, minimumFractionDigits:d}) : '—';
  const fmt0 = (v) => Number.isFinite(v) ? Math.round(v).toLocaleString() : '—';

  const idsToPersist = [
    'projectName','siteName','districtName','stateName','structureType','structureId',
    'areaHa','eventRain','annualRain','antecedentRain','season','soilRegime',
    'cnLandUse','cnTreatment','cnCondition','soilGroup','cLandUse','slopeRange','soilType','rainIntensity',
    'lengthM','elevationM','coeffAreaType','coeffK','barlowClass','barlowNature','strangeRain','groundState','dickensRegion','ryvesRegion'
  ];

  let last = null;

  function option(value, label=value) {
    const o = document.createElement('option');
    o.value = value; o.textContent = label; return o;
  }
  function fillSelect(el, values, preferred) {
    const old = preferred ?? el.value;
    el.innerHTML = '';
    values.forEach(v => el.appendChild(option(Array.isArray(v)?v[0]:v, Array.isArray(v)?v[1]:v)));
    if ([...el.options].some(o=>o.value===old)) el.value = old;
  }

  function initSelects() {
    const cnLandUses = [...new Set(D.cnRows.map(r=>r[0]))];
    fillSelect($('cnLandUse'), cnLandUses, 'Row Crops');
    updateTreatments('Straight Row','Good');

    const coeffs = Object.keys(D.coefficientAreas);
    fillSelect($('coeffAreaType'), coeffs, 'Parks, farms, Pastures');
    updateKDefault();

    fillSelect($('barlowClass'), Object.keys(D.barlowClasses), 'C');
    fillSelect($('dickensRegion'), D.peakConstants.dickens.map(([name,val])=>[String(val), `${name} — Cd ${val}`]), '14.28');
    fillSelect($('ryvesRegion'), D.peakConstants.ryves.map(([name,val])=>[String(val), `${name} — Cr ${val}`]), '10.2');
  }

  function updateTreatments(preferredTreatment, preferredCondition) {
    const land = $('cnLandUse').value;
    const treatments = [...new Set(D.cnRows.filter(r=>r[0]===land).map(r=>r[1]))];
    fillSelect($('cnTreatment'), treatments, preferredTreatment);
    updateConditions(preferredCondition);
  }
  function updateConditions(preferredCondition) {
    const land = $('cnLandUse').value, treatment = $('cnTreatment').value;
    const conditions = [...new Set(D.cnRows.filter(r=>r[0]===land && r[1]===treatment).map(r=>r[2]))];
    fillSelect($('cnCondition'), conditions, preferredCondition);
  }
  function updateKDefault() {
    const range = D.coefficientAreas[$('coeffAreaType').value];
    if (!range) return;
    $('coeffK').value = ((range[0]+range[1])/2).toFixed(2);
  }

  function selectedCN() {
    return C.cnValue(D,$('cnLandUse').value,$('cnTreatment').value,$('cnCondition').value,$('soilGroup').value);
  }
  function selectedC() {
    return C.rationalCValue(D,$('cLandUse').value,$('slopeRange').value,$('soilType').value);
  }

  function calcAll() {
    const areaHa = num('areaHa'), eventRain = num('eventRain'), annualRain = num('annualRain');
    const amc = C.calcAMC(num('antecedentRain'), $('season').value);
    const cn = selectedCN();
    const runoffC = selectedC();

    const cnResult = C.cnRunoff({
      data:D, rainfallMm:eventRain,
      zones:[{areaHa, cnOverride:cn}],
      soilRegime:$('soilRegime').value, amc
    });

    const coeff = C.coefficientRunoff({data:D,rainfallMm:eventRain,areaHa,areaType:$('coeffAreaType').value,K:num('coeffK')});
    const barlow = C.barlowRunoff({data:D,rainfallMm:eventRain,areaHa,catchmentClass:$('barlowClass').value,rainfallNature:$('barlowNature').value});
    const strange = C.strangeRunoff({data:D,dailyRainfallMm:num('strangeRain'),areaHa,groundState:$('groundState').value,adjustmentPct:0});
    const binnie = C.binnieRunoff({data:D,annualRainfallMm:annualRain,areaHa});

    const intensity = num('rainIntensity');
    const peak = C.rationalPeakFromIntensity({areaHa,C:runoffC,intensity});
    const tc = C.kirpichTc(num('lengthM'),num('elevationM'));
    const empirical = C.empiricalPeaks({areaHa,dickensCd:Number($('dickensRegion').value),ryvesCr:Number($('ryvesRegion').value)});

    last = {areaHa,eventRain,annualRain,amc,cn,runoffC,cnResult,coeff,barlow,strange,binnie,intensity,peak,tc,empirical};
    render(last);
    persist();
    return last;
  }

  function render(r) {
    $('amcOut').textContent = r.amc ?? '—';
    $('cnOut').textContent = fmt(r.cn,0);
    $('cOut').textContent = fmt(r.runoffC,2);

    $('mainVolume').textContent = fmt0(r.cnResult.volume);
    $('volumeSubtext').textContent = `Runoff depth ${fmt(r.cnResult.depth,1)} mm · CN ${fmt(r.cn,0)} · AMC ${r.amc ?? '—'}`;
    $('mainPeak').textContent = fmt(r.peak,2);
    $('peakSubtext').textContent = `C ${fmt(r.runoffC,2)} · I ${fmt(r.intensity,1)} mm/h · ${fmt(r.areaHa,1)} ha`;

    const runoffDepth = Number.isFinite(r.cnResult.depth) ? Math.max(0,r.cnResult.depth) : 0;
    const rainDepth = Number.isFinite(r.eventRain) && r.eventRain>0 ? r.eventRain : 0;
    const retained = Math.max(0,rainDepth-runoffDepth);
    const runoffPct = rainDepth>0 ? Math.min(100,runoffDepth/rainDepth*100) : 0;
    $('runoffSegment').style.width = `${runoffPct}%`;
    $('retainedSegment').style.width = `${100-runoffPct}%`;
    $('runoffDepthLegend').textContent = `${fmt(runoffDepth,1)} mm`;
    $('retainedDepthLegend').textContent = `${fmt(retained,1)} mm`;
    $('rainfallVolume').textContent = `${fmt0(C.depthAreaToVolume(r.eventRain,r.areaHa))} m³`;
    $('eventCoeff').textContent = rainDepth>0 ? fmt(runoffDepth/rainDepth,2) : '—';

    $('driverArea').textContent = fmt(r.areaHa,1);
    $('driverC').textContent = fmt(r.runoffC,2);
    $('driverI').textContent = fmt(r.intensity,1);
    $('driverTc').textContent = fmt(r.tc.Tc,1);

    renderVolumeComparison(r);
    renderPeakComparison(r);
    renderWarnings(r);
    renderReport(r);
    renderStatus(r);
  }

  function renderBars(container, items, kind='volume') {
    const el = typeof container==='string' ? $(container) : container;
    el.innerHTML='';
    const valid = items.filter(x=>Number.isFinite(x.value) && x.value>=0);
    const max = Math.max(1,...valid.map(x=>x.value));
    valid.forEach(x=>{
      const row=document.createElement('div'); row.className=`bar-row ${kind==='peak'?'peak':''}`;
      const name=document.createElement('div'); name.className='name'; name.textContent=x.name;
      const track=document.createElement('div'); track.className='bar-track';
      const fill=document.createElement('div'); fill.className='bar-fill'; fill.style.width=`${Math.max(0,x.value/max*100)}%`; track.appendChild(fill);
      const value=document.createElement('div'); value.className='bar-value'; value.textContent=kind==='peak'?fmt(x.value,2):fmt0(x.value);
      row.append(name,track,value); el.appendChild(row);
    });
    if (!valid.length) el.innerHTML='<p class="hint">Enter values to see the comparison.</p>';
  }

  function renderVolumeComparison(r) {
    const items = [
      {name:'CN method',depth:r.cnResult.depth,value:r.cnResult.volume,use:'Event · land/soil based'},
      {name:'K coefficient',depth:r.coeff.depth,value:r.coeff.volume,use:'Event · simple coefficient'},
      {name:'Barlow',depth:r.barlow.depth,value:r.barlow.volume,use:'Event · empirical'},
      {name:'Strange',depth:r.strange.depth,value:r.strange.volume,use:'Daily empirical table'}
    ];
    renderBars('volumeBars',items,'volume');
    const body=$('volumeCompareBody'); body.innerHTML='';
    items.forEach(x=>{
      const tr=document.createElement('tr');
      tr.innerHTML=`<td>${x.name}</td><td>${fmt(x.depth,1)}</td><td>${fmt0(x.value)}</td><td>${x.use}</td>`;
      body.appendChild(tr);
    });
    $('binnieAnnual').textContent=fmt0(r.binnie.volume);
  }

  function renderPeakComparison(r) {
    const items=[
      {name:'Rational',value:r.peak,role:'Primary selected calculation'},
      {name:'Dickens',value:r.empirical.dickens,role:'Regional empirical check'},
      {name:'Ryves',value:r.empirical.ryves,role:'Regional empirical check'},
      {name:'Ingle',value:r.empirical.ingle,role:'Empirical check'}
    ];
    renderBars('peakBars',items,'peak');
    const body=$('peakCompareBody'); body.innerHTML='';
    items.forEach(x=>{
      const tr=document.createElement('tr');
      tr.innerHTML=`<td>${x.name}</td><td>${fmt(x.value,2)} m³/s</td><td>${x.role}</td>`;
      body.appendChild(tr);
    });
  }

  function renderWarnings(r) {
    const warns=[];
    if (!Number.isFinite(r.areaHa) || r.areaHa<=0) warns.push('Enter a valid catchment area in hectares.');
    if (!Number.isFinite(r.eventRain) || r.eventRain<0) warns.push('Enter event rainfall for event runoff calculations.');
    if (!Number.isFinite(r.cn)) warns.push('The selected CN combination is incomplete.');
    if (!Number.isFinite(r.runoffC)) warns.push('The selected Rational Method C combination is incomplete.');
    if (Number.isFinite(r.areaHa) && (r.areaHa<40 || r.areaHa>80)) warns.push('CGWB describes the Rational Method as fairly applicable to small agricultural watersheds of about 40–80 ha. Confirm method applicability for this catchment.');
    if (r.coeff.inRange===false) warns.push(`Selected K is outside the manual range for ${$('coeffAreaType').value}.`);
    if (!Number.isFinite(r.binnie.volume) && Number.isFinite(r.annualRain)) warns.push('Binnie table interpolation is limited to the manual table range of 500–1100 mm annual rainfall.');
    if (Number.isFinite(r.tc.Tc) && Number.isFinite(r.intensity)) warns.push(`Rainfall intensity should correspond to the design duration/return period used for peak-flow calculation. Current Tc is about ${fmt(r.tc.Tc,1)} minutes.`);
    const el=$('warnings');
    el.innerHTML = warns.length ? warns.map(w=>`<div class="warning">${w}</div>`).join('') : '<div class="warning good">Inputs are complete. Review method applicability and site-specific rainfall before design use.</div>';
  }

  function renderStatus(r){
    const okay = Number.isFinite(r.areaHa)&&r.areaHa>0&&Number.isFinite(r.eventRain)&&Number.isFinite(r.cn)&&Number.isFinite(r.runoffC)&&Number.isFinite(r.intensity);
    $('inputStatus').textContent=okay?'Inputs complete':'Check inputs';
    $('inputStatus').style.background=okay?'#e7f3eb':'#fff4e2';
    $('inputStatus').style.color=okay?'#2d6740':'#8b5f18';
  }

  function renderReport(r){
    const project=$('projectName').value.trim() || 'Runoff Assessment';
    const siteParts=[$('siteName').value.trim(),$('districtName').value.trim(),$('stateName').value.trim()].filter(Boolean);
    $('reportProject').textContent=project;
    $('reportSite').textContent=siteParts.length?siteParts.join(' · '):`${$('structureType').value}${$('structureId').value.trim()?` · ${$('structureId').value.trim()}`:''}`;
    $('reportArea').textContent=fmt(r.areaHa,1);
    $('reportRain').textContent=fmt(r.eventRain,1);
    $('reportVolume').textContent=fmt0(r.cnResult.volume);
    $('reportPeak').textContent=fmt(r.peak,2);
    $('reportVolumeText').textContent=`For an event rainfall of ${fmt(r.eventRain,1)} mm over ${fmt(r.areaHa,1)} ha, the CN method estimates ${fmt(r.cnResult.depth,1)} mm of runoff, equivalent to approximately ${fmt0(r.cnResult.volume)} m³.`;
    $('reportPeakText').textContent=`Using runoff coefficient C = ${fmt(r.runoffC,2)} and design rainfall intensity ${fmt(r.intensity,1)} mm/h, the Rational Method estimates a peak runoff rate of approximately ${fmt(r.peak,2)} m³/s.`;
    const reportItems=[
      {name:'CN method',value:r.cnResult.volume},
      {name:'K coefficient',value:r.coeff.volume},
      {name:'Barlow',value:r.barlow.volume},
      {name:'Strange',value:r.strange.volume}
    ];
    renderBars('reportMethodBars',reportItems,'volume');
  }

  function persist(){
    const state={};
    idsToPersist.forEach(id=>{ if($(id)) state[id]=$(id).value; });
    try{localStorage.setItem('kgRunoffSimpleV3',JSON.stringify(state));}catch(e){}
  }
  function restore(){
    try{
      const raw=localStorage.getItem('kgRunoffSimpleV3'); if(!raw) return;
      const state=JSON.parse(raw);
      // Restore cascading CN controls in order
      if(state.cnLandUse) $('cnLandUse').value=state.cnLandUse;
      updateTreatments(state.cnTreatment,state.cnCondition);
      idsToPersist.filter(id=>!['cnLandUse','cnTreatment','cnCondition'].includes(id)).forEach(id=>{if($(id)&&state[id]!==undefined) $(id).value=state[id];});
    }catch(e){}
  }

  function loadExample(){
    $('projectName').value='CGWB Worked Example — Peak Runoff';
    $('siteName').value='Demonstration catchment';
    $('areaHa').value='500';
    $('eventRain').value='100';
    $('annualRain').value='900';
    $('antecedentRain').value='2';
    $('season').value='Growing';
    $('soilRegime').value='General / non-black soil';
    $('cLandUse').value='Agricultural land';
    $('slopeRange').value='0-5';
    $('soilType').value='Loam / Loam Clay';
    $('rainIntensity').value='77.96';
    $('lengthM').value='1950';
    $('elevationM').value='11.7';
    $('cnLandUse').value='Row Crops'; updateTreatments('Straight Row','Good'); $('soilGroup').value='B';
    $('coeffAreaType').value='Parks, farms, Pastures'; updateKDefault();
    $('barlowClass').value='C'; $('barlowNature').value='Heavy';
    $('strangeRain').value='50'; $('groundState').value='Damp';
    $('dickensRegion').value='14.28'; $('ryvesRegion').value='10.2';
    calcAll();
    location.hash='#results';
  }

  function reset(){
    try{localStorage.removeItem('kgRunoffSimpleV3');}catch(e){}
    location.reload();
  }

  function printClient(){
    calcAll();
    location.hash='#report';
    setTimeout(()=>window.print(),120);
  }

  function bind(){
    $('cnLandUse').addEventListener('change',()=>{updateTreatments();calcAll();});
    $('cnTreatment').addEventListener('change',()=>{updateConditions();calcAll();});
    $('coeffAreaType').addEventListener('change',()=>{updateKDefault();calcAll();});
    document.querySelectorAll('input,select').forEach(el=>{
      if(['cnLandUse','cnTreatment','coeffAreaType'].includes(el.id)) return;
      el.addEventListener('input',calcAll);
      el.addEventListener('change',calcAll);
    });
    $('calculateBtn').addEventListener('click',()=>{calcAll();location.hash='#results';});
    $('loadExample').addEventListener('click',loadExample);
    $('resetBtn').addEventListener('click',reset);
    $('clientPdf').addEventListener('click',printClient);
    $('clientPdf2').addEventListener('click',printClient);
  }

  initSelects();
  restore();
  bind();
  calcAll();
})();
