/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calculator, 
  Settings, 
  FileText, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Info, 
  ChevronRight,
  Download,
  LayoutDashboard,
  Box,
  User,
  History as HistoryIcon,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Tooltip
} from 'recharts';
import { cn } from './lib/utils';
import { KitchenShape, ModuleType, ProjectInput, EstimationResult } from './types';
import { calculateEstimation, DEFAULT_PRICES } from './services/estimationService';
import { generateClientPDF, generateInternalPDF } from './services/pdfService';

export default function App() {
  const [shape, setShape] = useState<KitchenShape>('I-Line');
  const [moduleType, setModuleType] = useState<ModuleType>('Full Set');
  const [sides, setSides] = useState<number[]>([3]);
  const [sinkStoveHoles, setSinkStoveHoles] = useState(2);
  const [drawerCount, setDrawerCount] = useState(3);
  const [useGranite, setUseGranite] = useState(true);
  const [clientInfo, setClientInfo] = useState({
    name: '',
    address: '',
    phone: '',
  });
  const [prices, setPrices] = useState({
    plywood: DEFAULT_PRICES.plywood18mm,
    hpl: DEFAULT_PRICES.hplStandard,
    granite: DEFAULT_PRICES.graniteNero,
    laborFull: DEFAULT_PRICES.laborFull,
    laborBottom: DEFAULT_PRICES.laborBottomCorrect,
    laborTop: DEFAULT_PRICES.laborTop,
    drawerRail: DEFAULT_PRICES.drawerRail,
    hinge: DEFAULT_PRICES.hinge,
    glue: 250000, // Default value
  });

  const [history, setHistory] = useState<EstimationResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('estimation_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const estimation = useMemo(() => {
    const input: ProjectInput = {
      shape,
      sides,
      moduleType,
      useGranite,
      granitePrice: prices.granite,
      plywoodPrice: prices.plywood,
      hplPrice: prices.hpl,
      laborWageFull: prices.laborFull,
      laborWageBottom: prices.laborBottom,
      laborWageTop: prices.laborTop,
      drawerRailPrice: prices.drawerRail,
      hingePrice: prices.hinge,
      gluePrice: prices.glue,
      sinkStoveHoles,
      drawerCount,
      clientInfo
    };
    return calculateEstimation(input);
  }, [shape, sides, moduleType, useGranite, prices, sinkStoveHoles, drawerCount, clientInfo]);

  const saveToHistory = () => {
    const newHistory = [estimation, ...history].slice(0, 20);
    setHistory(newHistory);
    localStorage.setItem('estimation_history', JSON.stringify(newHistory));
    alert('Estimasi berhasil disimpan ke riwayat.');
  };

  const deleteHistoryItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    setHistory(newHistory);
    localStorage.setItem('estimation_history', JSON.stringify(newHistory));
  };

  const loadFromHistory = (item: EstimationResult) => {
    setShape(item.summary.shape);
    setModuleType(item.summary.moduleType);
    setSides([item.summary.grossLength]); // Simplified for reload
    setClientInfo(item.clientInfo || { name: '', address: '', phone: '' });
    setShowHistory(false);
  };

  const addSide = () => {
    if (shape === 'I-Line' && sides.length >= 1) return;
    if (shape === 'L-Shape' && sides.length >= 2) return;
    if (shape === 'U-Shape' && sides.length >= 3) return;
    setSides([...sides, 2]);
  };

  const updateSide = (index: number, val: string) => {
    const newSides = [...sides];
    newSides[index] = parseFloat(val) || 0;
    setSides(newSides);
  };

  const removeSide = (index: number) => {
    setSides(sides.filter((_, i) => i !== index));
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const chartData = [
    { name: 'HPP', value: estimation.analysis.totalHpp },
    { name: 'Profit', value: estimation.analysis.profit },
  ];

  const COLORS = ['#141414', '#10b981'];

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#141414] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-[#141414]/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#141414] rounded-xl flex items-center justify-center text-white">
            <Calculator size={22} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Estimator Interior Pro</h1>
            <p className="text-xs text-[#141414]/50 font-medium uppercase tracking-wider">Production System v1.1</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 hover:bg-[#141414]/5 rounded-lg transition-colors relative"
          >
            <HistoryIcon size={20} />
            {history.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {history.length}
              </span>
            )}
          </button>
          <button className="p-2 hover:bg-[#141414]/5 rounded-lg transition-colors">
            <Settings size={20} />
          </button>
          <div className="flex gap-2">
            <button 
              onClick={() => generateClientPDF(estimation)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-emerald-700 transition-all"
            >
              <Download size={16} />
              Klien PDF
            </button>
            <button 
              onClick={() => generateInternalPDF(estimation)}
              className="bg-[#141414] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-[#141414]/90 transition-all"
            >
              <Download size={16} />
              Internal PDF
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-4 space-y-6">
          {/* Client Info Section */}
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-[#141414]/5">
            <div className="flex items-center gap-2 mb-6">
              <User size={18} className="text-indigo-600" />
              <h2 className="font-semibold">Informasi Klien</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-[#141414]/40 mb-1 block tracking-widest">Nama Klien</label>
                <input
                  type="text"
                  value={clientInfo.name}
                  onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                  className="w-full bg-[#F5F5F4] border-none rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all"
                  placeholder="Contoh: Bpk. Andi"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[#141414]/40 mb-1 block tracking-widest">No. Telepon</label>
                <input
                  type="text"
                  value={clientInfo.phone}
                  onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                  className="w-full bg-[#F5F5F4] border-none rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all"
                  placeholder="0812..."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[#141414]/40 mb-1 block tracking-widest">Alamat</label>
                <textarea
                  value={clientInfo.address}
                  onChange={(e) => setClientInfo({ ...clientInfo, address: e.target.value })}
                  className="w-full bg-[#F5F5F4] border-none rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all min-h-[80px]"
                  placeholder="Alamat lengkap proyek..."
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-[#141414]/5">
            <div className="flex items-center gap-2 mb-6">
              <LayoutDashboard size={18} className="text-emerald-600" />
              <h2 className="font-semibold">Konfigurasi Proyek</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold uppercase text-[#141414]/40 mb-2 block tracking-widest">Bentuk Dapur</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['I-Line', 'L-Shape', 'U-Shape'] as KitchenShape[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setShape(s);
                        if (s === 'I-Line') setSides([sides[0] || 3]);
                        if (s === 'L-Shape') setSides([sides[0] || 3, sides[1] || 2]);
                        if (s === 'U-Shape') setSides([sides[0] || 3, sides[1] || 2, sides[2] || 2]);
                      }}
                      className={cn(
                        "py-2.5 px-2 rounded-xl text-sm font-medium border transition-all",
                        shape === s 
                          ? "bg-[#141414] text-white border-[#141414]" 
                          : "bg-white text-[#141414]/60 border-[#141414]/10 hover:border-[#141414]/30"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-[#141414]/40 mb-2 block tracking-widest">Jenis Modul</label>
                <div className="grid grid-cols-1 gap-2">
                  {(['Full Set', 'Bawah Saja', 'Atas Saja'] as ModuleType[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setModuleType(m)}
                      className={cn(
                        "py-3 px-4 rounded-xl text-sm font-medium border text-left flex items-center justify-between transition-all",
                        moduleType === m 
                          ? "bg-[#141414] text-white border-[#141414]" 
                          : "bg-white text-[#141414]/60 border-[#141414]/10 hover:border-[#141414]/30"
                      )}
                    >
                      {m}
                      {moduleType === m && <ChevronRight size={16} />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase text-[#141414]/40 block tracking-widest">Panjang Sisi (m)</label>
                  <button 
                    onClick={addSide}
                    className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md hover:bg-emerald-100 transition-colors flex items-center gap-1"
                  >
                    <Plus size={10} /> Tambah
                  </button>
                </div>
                <div className="space-y-2">
                  {sides.map((side, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="number"
                          step="0.1"
                          value={side}
                          onChange={(e) => updateSide(idx, e.target.value)}
                          className="w-full bg-[#F5F5F4] border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all"
                          placeholder={`Sisi ${idx + 1}`}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#141414]/30">METER</span>
                      </div>
                      {sides.length > 1 && (
                        <button 
                          onClick={() => removeSide(idx)}
                          className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#141414]/5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold">Gunakan Granit Top Table?</p>
                    <p className="text-[10px] text-[#141414]/40">Opsional untuk kabinet bawah</p>
                  </div>
                  <button
                    onClick={() => setUseGranite(!useGranite)}
                    className={cn(
                      "w-12 h-6 rounded-full transition-all relative",
                      useGranite ? "bg-emerald-500" : "bg-[#141414]/10"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      useGranite ? "right-1" : "left-1"
                    )} />
                  </button>
                </div>

                {useGranite && (moduleType === 'Full Set' || moduleType === 'Bawah Saja') && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="text-xs font-bold uppercase text-[#141414]/40 mb-2 block tracking-widest">Lubang Sink/Kompor</label>
                    <input
                      type="number"
                      value={sinkStoveHoles}
                      onChange={(e) => setSinkStoveHoles(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#F5F5F4] border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all"
                    />
                  </div>
                )}

                {(moduleType === 'Full Set' || moduleType === 'Bawah Saja') && (
                  <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="text-xs font-bold uppercase text-[#141414]/40 mb-2 block tracking-widest">Jumlah Laci Standar</label>
                    <input
                      type="number"
                      value={drawerCount}
                      onChange={(e) => setDrawerCount(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#F5F5F4] border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          <button 
            onClick={saveToHistory}
            className="w-full bg-white border border-[#141414]/10 py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#141414]/5 transition-all"
          >
            <CheckCircle2 size={18} className="text-emerald-500" />
            Simpan ke Riwayat
          </button>

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-[#141414]/5">
            <div className="flex items-center gap-2 mb-6">
              <Settings size={18} className="text-blue-600" />
              <h2 className="font-semibold">Harga Satuan</h2>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Plywood 18mm', key: 'plywood' },
                { label: 'HPL Standar', key: 'hpl' },
                { label: 'Granit Nero', key: 'granite' },
                { label: 'Rel Laci (Set)', key: 'drawerRail' },
                { label: 'Engsel (Pcs)', key: 'hinge' },
                { label: 'Lem & Skrup (Lot)', key: 'glue' },
                { label: 'Upah Full Set (/m)', key: 'laborFull' },
                { label: 'Upah Bawah (/m)', key: 'laborBottom' },
                { label: 'Upah Atas (/m)', key: 'laborTop' },
              ].map((p) => (
                <div key={p.key}>
                  <label className="text-[10px] font-bold uppercase text-[#141414]/40 mb-1 block tracking-widest">{p.label}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#141414]/30">Rp</span>
                    <input
                      type="number"
                      value={prices[p.key as keyof typeof prices]}
                      onChange={(e) => setPrices({ ...prices, [p.key]: parseInt(e.target.value) || 0 })}
                      className="w-full bg-[#F5F5F4] border-none rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#141414]/10 transition-all"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 space-y-6 relative">
          {/* History Overlay */}
          <AnimatePresence>
            {showHistory && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute inset-0 z-40 bg-white rounded-2xl shadow-xl border border-[#141414]/10 p-6 overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <HistoryIcon size={20} className="text-indigo-600" />
                    <h2 className="font-bold text-lg">Riwayat Estimasi</h2>
                  </div>
                  <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg">
                    <XCircle size={24} />
                  </button>
                </div>
                
                {history.length === 0 ? (
                  <div className="text-center py-20 text-[#141414]/30">
                    <HistoryIcon size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-medium">Belum ada riwayat tersimpan</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {history.map((item) => (
                      <div key={item.id} className="bg-[#F5F5F4] p-4 rounded-2xl flex items-center justify-between group">
                        <div className="cursor-pointer flex-1" onClick={() => loadFromHistory(item)}>
                          <p className="font-bold text-sm">{item.clientInfo?.name || 'Tanpa Nama'}</p>
                          <p className="text-[10px] text-[#141414]/40 font-medium uppercase">
                            {item.summary.shape} • {item.summary.moduleType} • {new Date(item.timestamp).toLocaleDateString()}
                          </p>
                          <p className="text-xs font-bold text-emerald-600 mt-1">{formatCurrency(item.analysis.sellingPrice)}</p>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => generateClientPDF(item)}
                            className="p-2 bg-white text-emerald-600 rounded-lg shadow-sm hover:bg-emerald-50"
                          >
                            <Download size={16} />
                          </button>
                          <button 
                            onClick={() => deleteHistoryItem(item.id)}
                            className="p-2 bg-white text-red-500 rounded-lg shadow-sm hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#141414]/5">
              <p className="text-[10px] font-bold uppercase text-[#141414]/40 mb-1 tracking-widest">Panjang Bersih</p>
              <h3 className="text-2xl font-bold tracking-tight">{estimation.summary.netLength.toFixed(2)} <span className="text-sm font-medium text-[#141414]/40">m1</span></h3>
              <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 w-fit px-2 py-0.5 rounded">
                <Info size={10} /> Corner Logic Applied
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#141414]/5">
              <p className="text-[10px] font-bold uppercase text-[#141414]/40 mb-1 tracking-widest">Total HPP</p>
              <h3 className="text-2xl font-bold tracking-tight">{formatCurrency(estimation.analysis.totalHpp)}</h3>
              <p className="text-[10px] text-[#141414]/40 font-medium mt-1">Biaya Produksi Dasar</p>
            </div>
            <div className="bg-[#141414] p-5 rounded-2xl shadow-sm text-white">
              <p className="text-[10px] font-bold uppercase text-white/40 mb-1 tracking-widest">Harga Jual (30%)</p>
              <h3 className="text-2xl font-bold tracking-tight text-emerald-400">{formatCurrency(estimation.analysis.sellingPrice)}</h3>
              <p className="text-[10px] text-white/40 font-medium mt-1">Estimasi Margin Keuntungan</p>
            </div>
          </div>

          {/* Detailed Tables */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#141414]/5 overflow-hidden">
            <div className="p-6 border-b border-[#141414]/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-orange-600" />
                <h2 className="font-semibold">RAB Produksi & Material</h2>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F5F4] text-[10px] font-bold uppercase tracking-widest text-[#141414]/40">
                  <tr>
                    <th className="px-6 py-4">Item Pekerjaan / Material</th>
                    <th className="px-6 py-4">Qty</th>
                    <th className="px-6 py-4">Satuan</th>
                    <th className="px-6 py-4">Harga Satuan</th>
                    <th className="px-6 py-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141414]/5">
                  {estimation.rab.map((item, i) => (
                    <tr key={i} className="hover:bg-[#F5F5F4]/50 transition-colors">
                      <td className="px-6 py-4 font-medium">{item.item}</td>
                      <td className="px-6 py-4">{item.qty}</td>
                      <td className="px-6 py-4 text-[#141414]/50">{item.unit}</td>
                      <td className="px-6 py-4">{formatCurrency(item.price)}</td>
                      <td className="px-6 py-4 text-right font-semibold">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                  {estimation.topTable.map((item, i) => (
                    <tr key={`top-${i}`} className="hover:bg-[#F5F5F4]/50 transition-colors bg-blue-50/30">
                      <td className="px-6 py-4 font-medium">{item.item}</td>
                      <td className="px-6 py-4">{item.qty}</td>
                      <td className="px-6 py-4 text-[#141414]/50">{item.unit}</td>
                      <td className="px-6 py-4">{formatCurrency(item.price)}</td>
                      <td className="px-6 py-4 text-right font-semibold">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#141414] text-white">
                  <tr>
                    <td colSpan={4} className="px-6 py-4 font-bold text-right uppercase tracking-widest text-xs">Total HPP Produksi</td>
                    <td className="px-6 py-4 text-right font-bold text-lg">{formatCurrency(estimation.analysis.totalHpp)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Cutting List & Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-[#141414]/5 p-6">
              <div className="flex items-center gap-2 mb-6">
                <Box size={18} className="text-purple-600" />
                <h2 className="font-semibold">Daftar Potong Kasar (Cutting List)</h2>
              </div>
              <div className="space-y-3">
                {estimation.cuttingList.map((part, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#F5F5F4] rounded-xl">
                    <div>
                      <p className="text-xs font-bold text-[#141414]/80">{part.part}</p>
                      <p className="text-[10px] text-[#141414]/40 font-medium uppercase">{part.length} x {part.width} mm</p>
                    </div>
                    <div className="bg-[#141414] text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs">
                      {part.qty}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-orange-50 rounded-xl border border-orange-100">
                <p className="text-[10px] font-bold text-orange-800 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <Info size={10} /> Standar Ergonomi
                </p>
                <p className="text-xs text-orange-700 leading-relaxed">
                  Kedalaman bodi bawah 60cm, atas 35cm. Tinggi bodi standar 80cm. Gunakan edging minimal 1mm untuk hasil maksimal.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-[#141414]/5 p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp size={18} className="text-emerald-600" />
                <h2 className="font-semibold">Analisis Keuntungan</h2>
              </div>
              
              <div className="flex-1 min-h-[200px] mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#141414]/60">Margin Keuntungan</span>
                  <span className="text-sm font-bold text-emerald-600">{estimation.analysis.margin}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#141414]/60">Profit Bersih</span>
                  <span className="text-sm font-bold">{formatCurrency(estimation.analysis.profit)}</span>
                </div>
                <div className="pt-4 border-t border-[#141414]/5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold uppercase tracking-widest text-[#141414]/40">Harga Jual Final</span>
                    <span className="text-xl font-bold text-[#141414]">{formatCurrency(estimation.analysis.sellingPrice)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto p-6 text-center">
        <p className="text-[10px] font-bold uppercase text-[#141414]/20 tracking-[0.2em]">
          &copy; 2024 Estimator Interior Pro &bull; Professional Production Logic
        </p>
      </footer>
    </div>
  );
}
