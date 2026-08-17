window.CGWB_DATA = {
  binnie: [
    [500,15],[600,21],[700,25],[800,29],[900,34],[1000,38],[1100,40]
  ],
  coefficientAreas: {
    "Urban Residential": [0.30,0.50],
    "Forests": [0.05,0.20],
    "Commercial & Industrial": [0.90,0.90],
    "Parks, farms, Pastures": [0.05,0.30],
    "Asphalt or concrete pavement": [0.85,0.85]
  },
  barlowClasses: {
    A: {description:"Flat, cultivated and black cotton soils", average:10},
    B: {description:"Flat, partly cultivated — various soils", average:15},
    C: {description:"Average", average:20},
    D: {description:"Hills and plains with little cultivation", average:35},
    E: {description:"Very hilly and steep, with hardly any cultivation", average:45}
  },
  barlowEvent: {
    Negligible:{A:0,B:0,C:0,D:0,E:0},
    Light:{A:1,B:3,C:5,D:10,E:15},
    Medium:{A:10,B:15,C:20,D:25,E:33},
    Heavy:{A:20,B:33,C:40,D:55,E:70}
  },
  strangeDaily: [
    {rain:5, Dry:null, Damp:4, Wet:7},
    {rain:10, Dry:1, Damp:5, Wet:10},
    {rain:20, Dry:2, Damp:9, Wet:15},
    {rain:25, Dry:3, Damp:11, Wet:18},
    {rain:30, Dry:4, Damp:13, Wet:20},
    {rain:40, Dry:7, Damp:18, Wet:28},
    {rain:50, Dry:10, Damp:22, Wet:34},
    {rain:60, Dry:14, Damp:28, Wet:41},
    {rain:70, Dry:18, Damp:33, Wet:48},
    {rain:75, Dry:20, Damp:37, Wet:52},
    {rain:80, Dry:22, Damp:39, Wet:55},
    {rain:90, Dry:25, Damp:44, Wet:62},
    {rain:100, Dry:30, Damp:50, Wet:70}
  ],
  rationalC: [
    ["Woodland and forests","0-5","Sandy Loam",0.10],
    ["Woodland and forests","0-5","Loam / Loam Clay",0.30],
    ["Woodland and forests","0-5","Stiff Clay",0.40],
    ["Woodland and forests","5-10","Sandy Loam",0.25],
    ["Woodland and forests","5-10","Loam / Loam Clay",0.35],
    ["Woodland and forests","5-10","Stiff Clay",0.50],
    ["Woodland and forests","10-30","Sandy Loam",0.30],
    ["Woodland and forests","10-30","Loam / Loam Clay",0.50],
    ["Woodland and forests","10-30","Stiff Clay",0.60],
    ["Grassland","0-5","Sandy Loam",0.10],
    ["Grassland","0-5","Loam / Loam Clay",0.30],
    ["Grassland","0-5","Stiff Clay",0.40],
    ["Grassland","5-10","Sandy Loam",0.16],
    ["Grassland","5-10","Loam / Loam Clay",0.36],
    ["Grassland","5-10","Stiff Clay",0.55],
    ["Grassland","10-30","Sandy Loam",0.22],
    ["Grassland","10-30","Loam / Loam Clay",0.42],
    ["Grassland","10-30","Stiff Clay",0.60],
    ["Agricultural land","0-5","Sandy Loam",0.30],
    ["Agricultural land","0-5","Loam / Loam Clay",0.50],
    ["Agricultural land","0-5","Stiff Clay",0.60],
    ["Agricultural land","5-10","Sandy Loam",0.40],
    ["Agricultural land","5-10","Loam / Loam Clay",0.60],
    ["Agricultural land","5-10","Stiff Clay",0.70],
    ["Agricultural land","10-30","Sandy Loam",0.52],
    ["Agricultural land","10-30","Loam / Loam Clay",0.72],
    ["Agricultural land","10-30","Stiff Clay",0.82]
  ],
  cnRows: [
    ["Fallow","Straight Row","-",77,86,91,94],
    ["Row Crops","Straight Row","Poor",72,81,88,91],
    ["Row Crops","Straight Row","Good",67,78,85,89],
    ["Row Crops","Contoured","Poor",70,79,84,88],
    ["Row Crops","Contoured","Good",65,75,82,86],
    ["Row Crops","Contoured and Terraced","Poor",66,74,80,82],
    ["Row Crops","Contoured and Terraced","Good",62,71,78,81],
    ["Small Grain","Straight Row","Poor",65,76,84,88],
    ["Small Grain","Straight Row","Good",63,75,83,87],
    ["Small Grain","Contoured","Poor",63,74,82,85],
    ["Small Grain","Contoured","Good",61,73,81,84],
    ["Small Grain","Contoured and Terraced","Poor",61,72,79,82],
    ["Small Grain","Contoured and Terraced","Good",59,70,78,81],
    ["Close seeded legumes or rotation meadow","Straight Row","Poor",66,77,85,89],
    ["Close seeded legumes or rotation meadow","Straight Row","Good",58,72,81,85],
    ["Close seeded legumes or rotation meadow","Contoured","Poor",64,75,83,85],
    ["Close seeded legumes or rotation meadow","Contoured","Good",55,69,78,83],
    ["Close seeded legumes or rotation meadow","Contoured and Terraced","Poor",63,73,80,83],
    ["Close seeded legumes or rotation meadow","Contoured and Terraced","Good",51,67,76,80],
    ["Pasture or Range","-","Poor",68,79,86,89],
    ["Pasture or Range","-","Fair",49,69,79,84],
    ["Pasture or Range","Contoured","Good",39,69,79,84],
    ["Pasture or Range","Contoured","Poor",47,67,81,88],
    ["Pasture or Range","Contoured","Fair",25,59,75,83],
    ["Pasture or Range","-","Good",6,35,70,79],
    ["Meadow (Permanent)","-","Good",30,58,71,78],
    ["Woodlands (Farm Woodlots)","-","Poor",45,66,77,83],
    ["Woodlands (Farm Woodlots)","-","Fair",36,60,73,79],
    ["Woodlands (Farm Woodlots)","-","Good",25,55,70,77],
    ["Farmsteads","-","-",59,74,82,86],
    ["Roads (Dirt)","-","-",72,82,87,89],
    ["Roads (Hard Surface)","-","-",77,84,90,92]
  ],
  peakConstants: {
    dickens: [
      ["Northern states — Plains",6],
      ["Northern states — Hills (lower)",11],
      ["Northern states — Hills (upper)",14],
      ["Central states",14.28],
      ["Coastal area",22.28]
    ],
    ryves: [
      ["Within 80 km from east coast",6.8],
      ["80–160 km from east coast",8.5],
      ["Hills",10.2]
    ]
  },
  rainfallExample: [
    [5,15],[10,25],[15,32],[20,45],[25,50],[30,53],[40,60],[60,65]
  ]
};
