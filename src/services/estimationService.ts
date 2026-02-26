import { ProjectInput, EstimationResult } from '../types';

export const DEFAULT_PRICES = {
  plywood18mm: 255000,
  hplStandard: 160000,
  laborFull: 400000,
  laborBottom: 24000, // Wait, instruction says 240.000/m (Bawah), 160.000/m (Atas). Let me double check.
  // Instruction 4: Upah Tukang: Rp 400.000/m (Full), Rp 240.000/m (Bawah), Rp 160.000/m (Atas).
  laborBottomCorrect: 240000,
  laborTop: 160000,
  graniteNero: 1200000,
  drawerRail: 75000, // Assumption for calculation
  hinge: 15000, // Assumption
};

export function calculateEstimation(input: ProjectInput): EstimationResult {
  const { shape, sides, moduleType, useGranite } = input;
  
  // 1. Logic Perhitungan Panjang
  const grossLength = sides.reduce((acc, curr) => acc + curr, 0);
  let netLength = grossLength;
  
  if (shape === 'L-Shape') {
    netLength = Math.max(0, grossLength - 0.6);
  } else if (shape === 'U-Shape') {
    netLength = Math.max(0, grossLength - 1.2);
  }

  // 2. Formula Material & Wastage
  let factorModul = 0;
  let laborPricePerM = 0;
  
  if (moduleType === 'Full Set') {
    factorModul = 1.5;
    laborPricePerM = input.laborWageFull;
  } else if (moduleType === 'Bawah Saja') {
    factorModul = 0.9;
    laborPricePerM = input.laborWageBottom;
  } else if (moduleType === 'Atas Saja') {
    factorModul = 0.6;
    laborPricePerM = input.laborWageTop;
  }

  // Plywood 18mm (Bodi)
  const plywoodQty = (netLength * factorModul) * 1.2;
  
  // Laci (Drawer Box) logic
  const drawerUnits = input.drawerCount;
  const extraPlywoodForDrawers = drawerUnits * 0.15; // Approx 0.15 sheet per drawer box
  
  // Hambalan Tengah (Middle Shelves)
  const modulesCount = Math.ceil(netLength / 0.6);
  const shelfCount = (moduleType === 'Full Set' ? modulesCount * 2 : modulesCount);
  const extraPlywoodForShelves = shelfCount * 0.1; // Approx 0.1 sheet per shelf

  const totalPlywood = plywoodQty + extraPlywoodForDrawers + extraPlywoodForShelves;

  // HPL
  const hplQty = (netLength * 0.8) * 1.15;

  // Accessories
  const drawerRails = drawerUnits; 
  const hinges = Math.ceil(netLength / 0.4) * 2; 

  // RAB Items
  const rab = [
    { item: 'Plywood 18mm (Bodi, Laci & Hambalan)', qty: Number(totalPlywood.toFixed(2)), unit: 'Lembar', price: input.plywoodPrice, total: totalPlywood * input.plywoodPrice },
    { item: 'HPL Finishing', qty: Number(hplQty.toFixed(2)), unit: 'Lembar', price: input.hplPrice, total: hplQty * input.hplPrice },
    { item: 'Upah Tukang', qty: Number(grossLength.toFixed(2)), unit: 'm1', price: laborPricePerM, total: grossLength * laborPricePerM },
    { item: 'Rel Laci', qty: drawerRails, unit: 'Set', price: input.drawerRailPrice, total: drawerRails * input.drawerRailPrice },
    { item: 'Engsel Slowmotion', qty: hinges, unit: 'Pcs', price: input.hingePrice, total: hinges * input.hingePrice },
    { item: 'Lem Kuning & Skrup', qty: 1, unit: 'Lot', price: input.gluePrice, total: input.gluePrice },
  ];

  // Top Table
  const topTable = [];
  if (useGranite && (moduleType === 'Bawah Saja' || moduleType === 'Full Set')) {
    const graniteTotal = netLength * input.granitePrice;
    const holeCost = input.sinkStoveHoles * 150000;
    topTable.push({ item: 'Granit Top Table', qty: Number(netLength.toFixed(2)), unit: 'm1', price: input.granitePrice, total: graniteTotal });
    topTable.push({ item: 'Potong Lubang Sink/Kompor', qty: input.sinkStoveHoles, unit: 'Titik', price: 150000, total: holeCost });
  }

  // Cutting List (Rough)
  const cuttingList = [];
  if (moduleType === 'Bawah Saja' || moduleType === 'Full Set') {
    cuttingList.push({ part: 'Samping Bodi Bawah', length: 800, width: 580, qty: Math.ceil(netLength / 0.6) + 1 });
    cuttingList.push({ part: 'Alas Bawah', length: Math.round(netLength * 1000), width: 580, qty: 1 });
    cuttingList.push({ part: 'Pintu Bawah', length: 700, width: 400, qty: Math.ceil(netLength / 0.4) });
    cuttingList.push({ part: 'Hambalan Bawah', length: 560, width: 550, qty: Math.floor(netLength / 0.6) });
    if (drawerUnits > 0) {
      cuttingList.push({ part: 'Box Laci (Set)', length: 500, width: 150, qty: drawerUnits * 4 });
    }
  }
  if (moduleType === 'Atas Saja' || moduleType === 'Full Set') {
    cuttingList.push({ part: 'Samping Bodi Atas', length: 800, width: 330, qty: Math.ceil(netLength / 0.6) + 1 });
    cuttingList.push({ part: 'Alas/Top Atas', length: Math.round(netLength * 1000), width: 330, qty: 2 });
    cuttingList.push({ part: 'Pintu Atas', length: 800, width: 400, qty: Math.ceil(netLength / 0.4) });
    cuttingList.push({ part: 'Hambalan Atas', length: 560, width: 300, qty: Math.floor(netLength / 0.6) });
  }

  const totalHpp = rab.reduce((sum, item) => sum + item.total, 0) + topTable.reduce((sum, item) => sum + item.total, 0);
  const sellingPrice = totalHpp * 1.3; // Margin 30%
  const profit = sellingPrice - totalHpp;

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
    clientInfo: input.clientInfo,
    summary: { shape, moduleType, grossLength, netLength },
    rab,
    topTable,
    cuttingList,
    analysis: {
      totalHpp,
      sellingPrice,
      profit,
      margin: 30
    }
  };
}
