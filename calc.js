(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RunoffCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const finite = (v) => Number.isFinite(Number(v));
  const num = (v) => finite(v) ? Number(v) : null;
  const round = (v, d = 3) => Number.isFinite(v) ? Number(v.toFixed(d)) : null;

  function linearInterpolate(points, x, clamp = false) {
    const p = points.filter(([a,b]) => finite(a) && finite(b)).map(([a,b]) => [Number(a),Number(b)]).sort((a,b)=>a[0]-b[0]);
    if (!p.length || !finite(x)) return {value:null, clamped:false};
    x = Number(x);
    if (x < p[0][0]) return clamp ? {value:p[0][1],clamped:true} : {value:null,clamped:false};
    if (x > p[p.length-1][0]) return clamp ? {value:p[p.length-1][1],clamped:true} : {value:null,clamped:false};
    if (x === p[0][0]) return {value:p[0][1],clamped:false};
    for (let i=0;i<p.length-1;i++) {
      const [x1,y1]=p[i], [x2,y2]=p[i+1];
      if (x === x2) return {value:y2,clamped:false};
      if (x > x1 && x < x2) return {value:y1+(x-x1)*(y2-y1)/(x2-x1),clamped:false};
    }
    return {value:p[p.length-1][1],clamped:false};
  }

  function calcAMC(antecedentCm, season) {
    const r = num(antecedentCm);
    if (r === null) return null;
    if (season === 'Dormant') return r < 1.25 ? 'I' : (r <= 2.75 ? 'II' : 'III');
    return r < 3.5 ? 'I' : (r <= 5.25 ? 'II' : 'III');
  }

  function cnValue(data, landUse, treatment, condition, soilGroup) {
    const idx = {A:3,B:4,C:5,D:6}[soilGroup];
    if (idx === undefined) return null;
    const row = data.cnRows.find(r => r[0]===landUse && r[1]===treatment && r[2]===condition);
    return row ? Number(row[idx]) : null;
  }

  function rationalCValue(data, landUse, slopeRange, soilType) {
    const row = data.rationalC.find(r => r[0]===landUse && r[1]===slopeRange && r[2]===soilType);
    return row ? Number(row[3]) : null;
  }

  function cnRunoff({data, rainfallMm, zones, soilRegime='General / non-black soil', amc='II'}) {
    const valid = (zones||[]).map(z => {
      const area = num(z.area);
      const cn = num(z.cnOverride) ?? cnValue(data,z.landUse,z.treatment,z.condition,z.soilGroup);
      return area && area>0 && cn ? {area,cn} : null;
    }).filter(Boolean);
    const area = valid.reduce((s,z)=>s+z.area,0);
    if (!area) return {area:0,weightedCN:null,S:null,iaRatio:null,Ia:null,depth:null,volume:null};
    const weightedCN = valid.reduce((s,z)=>s+z.area*z.cn,0)/area;
    const S = 25400/weightedCN - 254;
    const iaRatio = (soilRegime==='Black soil' && amc!=='I') ? 0.1 : 0.3;
    const Ia = iaRatio*S;
    const P = num(rainfallMm);
    const depth = P===null ? null : (P<=Ia ? 0 : Math.pow(P-Ia,2)/((P-Ia)+S));
    const volume = depth===null ? null : depth*area*1000;
    return {area,weightedCN,S,iaRatio,Ia,depth,volume};
  }

  function coefficientRunoff({data, rainfallMm, areaKm2, areaType, K}) {
    const range = data.coefficientAreas[areaType] || [null,null];
    const k = num(K), P=num(rainfallMm), A=num(areaKm2);
    const depth = k===null || P===null ? null : k*P;
    return {range, K:k, inRange:k!==null && range[0]!==null ? k>=range[0] && k<=range[1] : null,
      depth, volume: depth===null || A===null ? null : depth*A*1000};
  }

  function barlowRunoff({data, rainfallMm, areaKm2, catchmentClass, rainfallNature}) {
    const pct = data.barlowEvent[rainfallNature]?.[catchmentClass];
    const P=num(rainfallMm), A=num(areaKm2);
    const depth = pct===undefined || P===null ? null : P*pct/100;
    return {percent:pct ?? null, depth, volume:depth===null || A===null ? null : depth*A*1000};
  }

  function strangeRunoff({data, dailyRainfallMm, areaKm2, groundState, adjustmentPct=0}) {
    const rain=num(dailyRainfallMm), A=num(areaKm2), adj=Math.max(-25,Math.min(25,num(adjustmentPct)??0));
    if (rain===null || !['Dry','Damp','Wet'].includes(groundState)) return {percent:null,depth:null,volume:null,adjustmentPct:adj};
    if (groundState==='Dry' && rain<10) return {percent:null,depth:null,volume:null,adjustmentPct:adj};
    const points = data.strangeDaily.filter(r=>r[groundState]!==null).map(r=>[r.rain,r[groundState]]);
    const {value:pct} = linearInterpolate(points,rain,false);
    if (pct===null) return {percent:null,depth:null,volume:null,adjustmentPct:adj};
    const depth=rain*pct/100*(1+adj/100);
    return {percent:pct,depth,volume:A===null?null:depth*A*1000,adjustmentPct:adj};
  }

  function binnieRunoff({data, annualRainfallMm, areaKm2}) {
    const P=num(annualRainfallMm), A=num(areaKm2);
    const {value:pct}=linearInterpolate(data.binnie,P,false);
    const depth=pct===null || P===null ? null : P*pct/100;
    return {percent:pct,depth,volume:depth===null || A===null?null:depth*A*1000};
  }

  function rationalPeak({data, lengthM, elevationDiffM, rainfallPairs, zones}) {
    const L=num(lengthM), H=num(elevationDiffM);
    if (!L || !H || L<=0 || H<=0) return {slope:null,Tc:null,rainfallDepth:null,intensity:null,weightedC:null,area:null,peak:null,clampedRainfall:false};
    const slope=H/L;
    const Tc=0.01947*Math.pow(L,0.77)*Math.pow(slope,-0.385);
    const interp=linearInterpolate(rainfallPairs,Tc,true);
    const rainfallDepth=interp.value;
    const intensity=rainfallDepth===null?null:rainfallDepth*60/Tc;
    const valid=(zones||[]).map(z=>{
      const area=num(z.area);
      const auto=rationalCValue(data,z.landUse,z.slopeRange,z.soilType);
      const override=num(z.cOverride);
      const c=override!==null?override:auto;
      return area && area>0 && c!==null ? {area,c} : null;
    }).filter(Boolean);
    const area=valid.reduce((s,z)=>s+z.area,0);
    const weightedC=area?valid.reduce((s,z)=>s+z.area*z.c,0)/area:null;
    const peak=weightedC===null || intensity===null || !area ? null : weightedC*intensity*area/3.6;
    return {slope,Tc,rainfallDepth,intensity,weightedC,area,peak,clampedRainfall:interp.clamped};
  }

  function empiricalPeaks({areaKm2,dickensCd,ryvesCr}) {
    const A=num(areaKm2), cd=num(dickensCd), cr=num(ryvesCr);
    if (!A || A<=0) return {dickens:null,ryves:null,ingle:null};
    return {
      dickens: cd===null?null:cd*Math.pow(A,0.75),
      ryves: cr===null?null:cr*Math.pow(A,2/3),
      ingle: 123*A/(A+10.4)
    };
  }

  return {linearInterpolate,calcAMC,cnValue,rationalCValue,cnRunoff,coefficientRunoff,barlowRunoff,strangeRunoff,binnieRunoff,rationalPeak,empiricalPeaks,round};
});
