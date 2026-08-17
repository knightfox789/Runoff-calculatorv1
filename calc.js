(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RunoffCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const finite = (v) => Number.isFinite(Number(v));
  const num = (v) => finite(v) ? Number(v) : null;
  const round = (v, d = 3) => Number.isFinite(v) ? Number(v.toFixed(d)) : null;
  const haToKm2 = (ha) => finite(ha) ? Number(ha) / 100 : null;
  const depthAreaToVolume = (depthMm, areaHa) => finite(depthMm) && finite(areaHa) ? Number(depthMm) * Number(areaHa) * 10 : null;

  function linearInterpolate(points, x, clamp = false) {
    const p = (points || []).filter(([a,b]) => finite(a) && finite(b)).map(([a,b]) => [Number(a),Number(b)]).sort((a,b)=>a[0]-b[0]);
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

  function runoffFromCN({rainfallMm, cn, soilRegime='General / non-black soil', amc='II'}) {
    const P = num(rainfallMm), CN = num(cn);
    if (P === null || CN === null || CN <= 0 || CN > 100) return {S:null,iaRatio:null,Ia:null,depth:null};
    const S = 25400/CN - 254;
    const iaRatio = (soilRegime==='Black soil' && amc!=='I') ? 0.1 : 0.3;
    const Ia = iaRatio*S;
    const depth = P <= Ia ? 0 : Math.pow(P-Ia,2)/((P-Ia)+S);
    return {S,iaRatio,Ia,depth};
  }

  function cnRunoff({data, rainfallMm, zones, soilRegime='General / non-black soil', amc='II'}) {
    const valid = (zones||[]).map(z => {
      const areaHa = num(z.areaHa ?? z.area);
      const cn = num(z.cnOverride) ?? cnValue(data,z.landUse,z.treatment,z.condition,z.soilGroup);
      return areaHa && areaHa>0 && cn ? {areaHa,cn} : null;
    }).filter(Boolean);
    const areaHa = valid.reduce((s,z)=>s+z.areaHa,0);
    if (!areaHa) return {areaHa:0,weightedCN:null,S:null,iaRatio:null,Ia:null,depth:null,volume:null};
    const weightedCN = valid.reduce((s,z)=>s+z.areaHa*z.cn,0)/areaHa;
    const base = runoffFromCN({rainfallMm, cn:weightedCN, soilRegime, amc});
    const volume = base.depth===null ? null : depthAreaToVolume(base.depth,areaHa);
    return {areaHa,weightedCN,...base,volume};
  }

  function coefficientRunoff({data, rainfallMm, areaHa, areaType, K}) {
    const range = data.coefficientAreas[areaType] || [null,null];
    const k = num(K), P=num(rainfallMm), A=num(areaHa);
    const depth = k===null || P===null ? null : k*P;
    return {range, K:k, inRange:k!==null && range[0]!==null ? k>=range[0] && k<=range[1] : null,
      depth, volume: depth===null || A===null ? null : depthAreaToVolume(depth,A)};
  }

  function barlowRunoff({data, rainfallMm, areaHa, catchmentClass, rainfallNature}) {
    const pct = data.barlowEvent[rainfallNature]?.[catchmentClass];
    const P=num(rainfallMm), A=num(areaHa);
    const depth = pct===undefined || P===null ? null : P*pct/100;
    return {percent:pct ?? null, depth, volume:depth===null || A===null ? null : depthAreaToVolume(depth,A)};
  }

  function strangeRunoff({data, dailyRainfallMm, areaHa, groundState, adjustmentPct=0}) {
    const rain=num(dailyRainfallMm), A=num(areaHa), adj=Math.max(-25,Math.min(25,num(adjustmentPct)??0));
    if (rain===null || !['Dry','Damp','Wet'].includes(groundState)) return {percent:null,depth:null,volume:null,adjustmentPct:adj};
    if (groundState==='Dry' && rain<10) return {percent:null,depth:null,volume:null,adjustmentPct:adj};
    const points = data.strangeDaily.filter(r=>r[groundState]!==null).map(r=>[r.rain,r[groundState]]);
    const {value:pct} = linearInterpolate(points,rain,false);
    if (pct===null) return {percent:null,depth:null,volume:null,adjustmentPct:adj};
    const depth=rain*pct/100*(1+adj/100);
    return {percent:pct,depth,volume:A===null?null:depthAreaToVolume(depth,A),adjustmentPct:adj};
  }

  function binnieRunoff({data, annualRainfallMm, areaHa}) {
    const P=num(annualRainfallMm), A=num(areaHa);
    const {value:pct}=linearInterpolate(data.binnie,P,false);
    const depth=pct===null || P===null ? null : P*pct/100;
    return {percent:pct,depth,volume:depth===null || A===null?null:depthAreaToVolume(depth,A)};
  }


  function kirpichTc(lengthM, elevationDiffM) {
    const L=num(lengthM), H=num(elevationDiffM);
    if (!L || !H || L<=0 || H<=0) return {slope:null,Tc:null};
    const slope=H/L;
    const Tc=0.01947*Math.pow(L,0.77)*Math.pow(slope,-0.385);
    return {slope,Tc};
  }

  function rationalPeak({data, lengthM, elevationDiffM, rainfallPairs, zones}) {
    const L=num(lengthM), H=num(elevationDiffM);
    if (!L || !H || L<=0 || H<=0) return {slope:null,Tc:null,rainfallDepth:null,intensity:null,weightedC:null,areaHa:null,peak:null,clampedRainfall:false};
    const {slope,Tc}=kirpichTc(L,H);
    const interp=linearInterpolate(rainfallPairs,Tc,true);
    const rainfallDepth=interp.value;
    const intensity=rainfallDepth===null?null:rainfallDepth*60/Tc;
    const valid=(zones||[]).map(z=>{
      const areaHa=num(z.areaHa ?? z.area);
      const auto=rationalCValue(data,z.landUse,z.slopeRange,z.soilType);
      const override=num(z.cOverride);
      const c=override!==null?override:auto;
      return areaHa && areaHa>0 && c!==null ? {areaHa,c} : null;
    }).filter(Boolean);
    const areaHa=valid.reduce((s,z)=>s+z.areaHa,0);
    const weightedC=areaHa?valid.reduce((s,z)=>s+z.areaHa*z.c,0)/areaHa:null;
    // Rational Method metric form in manual uses A in km²: Qp = CIA/3.6.
    // With A in hectares, A(km²)=A(ha)/100, therefore Qp = C I A(ha) / 360.
    const peak=weightedC===null || intensity===null || !areaHa ? null : weightedC*intensity*areaHa/360;
    return {slope,Tc,rainfallDepth,intensity,weightedC,areaHa,peak,clampedRainfall:interp.clamped};
  }

  function rationalPeakFromIntensity({areaHa, C, intensity}) {
    const A=num(areaHa), c=num(C), I=num(intensity);
    if (!A || c===null || I===null) return null;
    return c*I*A/360;
  }

  function empiricalPeaks({areaHa,dickensCd,ryvesCr}) {
    const Aha=num(areaHa), cd=num(dickensCd), cr=num(ryvesCr);
    if (!Aha || Aha<=0) return {areaKm2:null,dickens:null,ryves:null,ingle:null};
    const A=haToKm2(Aha);
    return {
      areaKm2:A,
      dickens: cd===null?null:cd*Math.pow(A,0.75),
      ryves: cr===null?null:cr*Math.pow(A,2/3),
      ingle: 123*A/(A+10.4)
    };
  }

  function treatmentScenario({rainfallMm, areaHa, beforeCN, afterCN, beforeC, afterC, intensity, soilRegime, amc}) {
    const before = runoffFromCN({rainfallMm,cn:beforeCN,soilRegime,amc});
    const after = runoffFromCN({rainfallMm,cn:afterCN,soilRegime,amc});
    const beforeVolume = before.depth===null?null:depthAreaToVolume(before.depth,areaHa);
    const afterVolume = after.depth===null?null:depthAreaToVolume(after.depth,areaHa);
    const beforePeak = rationalPeakFromIntensity({areaHa,C:beforeC,intensity});
    const afterPeak = rationalPeakFromIntensity({areaHa,C:afterC,intensity});
    const volumeReductionPct = beforeVolume>0 && afterVolume!==null ? (beforeVolume-afterVolume)/beforeVolume*100 : null;
    const peakReductionPct = beforePeak>0 && afterPeak!==null ? (beforePeak-afterPeak)/beforePeak*100 : null;
    return {beforeDepth:before.depth,afterDepth:after.depth,beforeVolume,afterVolume,volumeReductionPct,beforePeak,afterPeak,peakReductionPct};
  }

  return {
    linearInterpolate,calcAMC,cnValue,rationalCValue,runoffFromCN,cnRunoff,coefficientRunoff,
    barlowRunoff,strangeRunoff,binnieRunoff,rationalPeak,rationalPeakFromIntensity,empiricalPeaks,
    treatmentScenario,depthAreaToVolume,haToKm2,kirpichTc,round
  };
});
