import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EstimationResult } from '../types';

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
};

export const generateClientPDF = (data: EstimationResult) => {
  console.log('Generating Client PDF...', data);
  try {
    if (!jsPDF) {
      throw new Error('jsPDF is not loaded');
    }
    const doc = new jsPDF();
    const client = data.clientInfo;

    // Header
    doc.setFontSize(20);
    doc.text('QUOTATION INTERIOR', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`ID: ${data.id}`, 200, 10, { align: 'right' });
    doc.text(`Tanggal: ${new Date(data.timestamp).toLocaleDateString('id-ID')}`, 200, 15, { align: 'right' });

    // Client Info
    doc.setFontSize(12);
    doc.text('Kepada Yth:', 14, 40);
    doc.setFontSize(10);
    doc.text(`Nama: ${client?.name || '-'}`, 14, 45);
    doc.text(`Alamat: ${client?.address || '-'}`, 14, 50);
    doc.text(`No. Telp: ${client?.phone || '-'}`, 14, 55);

    // Project Summary
    doc.text(`Bentuk Dapur: ${data.summary.shape}`, 14, 65);
    doc.text(`Jenis Modul: ${data.summary.moduleType}`, 14, 70);
    doc.text(`Panjang Bersih: ${data.summary.netLength.toFixed(2)} m1`, 14, 75);

    // Table
    const tableData = [
      ['Deskripsi Pekerjaan', 'Qty', 'Satuan', 'Harga Satuan', 'Total'],
      [`Pekerjaan Kabinet ${data.summary.moduleType} (${data.summary.shape})`, '1', 'Lot', formatCurrency(data.analysis.sellingPrice), formatCurrency(data.analysis.sellingPrice)],
    ];

    autoTable(doc, {
      startY: 85,
      head: [tableData[0]],
      body: [tableData[1]],
      theme: 'grid',
      headStyles: { fillColor: [20, 20, 20] },
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;

    doc.text('Keterangan:', 14, finalY + 10);
    doc.text('- Harga sudah termasuk pemasangan dan pengiriman area kota.', 14, finalY + 15);
    doc.text('- Waktu pengerjaan estimasi 14-21 hari kerja.', 14, finalY + 20);

    doc.save(`Quotation_${client?.name || 'Client'}_${data.id}.pdf`);
  } catch (error) {
    console.error('Error generating client PDF:', error);
    alert('Gagal membuat PDF. Silakan coba lagi.');
  }
};

export const generateInternalPDF = (data: EstimationResult) => {
  console.log('Generating Internal PDF...', data);
  try {
    if (!jsPDF) {
      throw new Error('jsPDF is not loaded');
    }
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('LEMBAR PRODUKSI & RAB INTERNAL', 105, 20, { align: 'center' });

    doc.setFontSize(10);
    doc.text(`ID: ${data.id}`, 14, 30);
    doc.text(`Project: ${data.summary.shape} - ${data.summary.moduleType}`, 14, 35);
    doc.text(`Client: ${data.clientInfo?.name || '-'}`, 14, 40);

    // RAB Table
    doc.text('RINCIAN BIAYA (RAB)', 14, 50);
    const rabRows = data.rab.map(item => [item.item, item.qty, item.unit, formatCurrency(item.price), formatCurrency(item.total)]);
    if (data.topTable.length > 0) {
      data.topTable.forEach(item => {
        rabRows.push([item.item, item.qty, item.unit, formatCurrency(item.price), formatCurrency(item.total)]);
      });
    }

    autoTable(doc, {
      startY: 55,
      head: [['Item', 'Qty', 'Satuan', 'Harga', 'Total']],
      body: rabRows,
      theme: 'striped',
    });

    let finalY = (doc as any).lastAutoTable.finalY + 10;

    // Cutting List Table
    doc.text('DAFTAR POTONG (CUTTING LIST)', 14, finalY);
    const cuttingRows = data.cuttingList.map(part => [part.part, `${part.length}x${part.width}mm`, part.qty]);

    autoTable(doc, {
      startY: finalY + 5,
      head: [['Bagian', 'Dimensi', 'Qty']],
      body: cuttingRows,
      theme: 'grid',
    });

    finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text(`TOTAL HPP: ${formatCurrency(data.analysis.totalHpp)}`, 14, finalY);
    doc.text(`ESTIMASI PROFIT: ${formatCurrency(data.analysis.profit)}`, 14, finalY + 5);

    doc.save(`Internal_Sheet_${data.id}.pdf`);
  } catch (error) {
    console.error('Error generating internal PDF:', error);
    alert('Gagal membuat PDF Internal. Silakan coba lagi.');
  }
};
