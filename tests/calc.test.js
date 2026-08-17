const assert = require('assert');
const C = require('../calc.js');
const data = {
  binnie:[[500,15],[600,21],[700,25],[800,29],[900,34],[1000,38],[1100,40]],
  coefficientAreas:{'Parks, farms, Pastures':[0.05,0.30]}, barlowEvent:{Heavy:{C:40}},
  strangeDaily:[{rain:10,Dry:1,Damp:5,Wet:10},{rain:20,Dry:2,Damp:9,Wet:15},{rain:50,Dry:10,Damp:22,Wet:34},{rain:100,Dry:30,Damp:50,Wet:70}],
  rationalC:[],cnRows:[]
};
function near(actual,expected,tol=1e-3){assert.ok(Math.abs(actual-expected)<=tol,`${actual} != ${expected}`);}
assert.equal(C.calcAMC(2,'Growing'),'I'); assert.equal(C.calcAMC(4,'Growing'),'II'); assert.equal(C.calcAMC(6,'Growing'),'III');
near(C.depthAreaToVolume(20,500),100000); near(C.haToKm2(500),5);
const tc=C.kirpichTc(1950,11.7);near(tc.Tc,47.65,0.1);near(tc.slope,0.006,1e-6);
const coeff=C.coefficientRunoff({data,rainfallMm:100,areaHa:500,areaType:'Parks, farms, Pastures',K:0.2});near(coeff.depth,20);near(coeff.volume,100000);
const bar=C.barlowRunoff({data,rainfallMm:100,areaHa:500,catchmentClass:'C',rainfallNature:'Heavy'});near(bar.depth,40);near(bar.volume,200000);
const st=C.strangeRunoff({data,dailyRainfallMm:50,areaHa:500,groundState:'Damp',adjustmentPct:0});near(st.percent,22);near(st.depth,11);near(st.volume,55000);
const bi=C.binnieRunoff({data,annualRainfallMm:900,areaHa:500});near(bi.percent,34);near(bi.depth,306);near(bi.volume,1530000);
const peak=C.rationalPeak({data,lengthM:1950,elevationDiffM:11.7,rainfallPairs:[[5,15],[10,25],[15,32],[20,45],[25,50],[30,53],[40,60],[60,65]],zones:[{areaHa:200,cOverride:0.2},{areaHa:300,cOverride:0.7}]});near(peak.Tc,47.65,0.1);near(peak.weightedC,0.5);near(peak.peak,54.138,0.15);near(peak.areaHa,500);
const emp=C.empiricalPeaks({areaHa:500,dickensCd:14.28,ryvesCr:10.2});near(emp.areaKm2,5);
console.log('All hectare-based calculator tests passed.');
