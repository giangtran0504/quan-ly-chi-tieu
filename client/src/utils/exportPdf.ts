import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';

export const exportStatementToPdf = (walletName: string, transactions: any[], dateRange: any) => {
  const doc = new jsPDF();
  const dateStr = dayjs().format('DD-MM-YYYY');

  // 1. Add Header
  doc.setFontSize(18);
  doc.text(`Sao Kê: ${walletName}`, 14, 20);
  
  doc.setFontSize(11);
  doc.text(`Period: ${dateRange[0].format('DD/MM/YYYY')} - ${dateRange[1].format('DD/MM/YYYY')}`, 14, 30);
  doc.text(`Exported on: ${dateStr}`, 14, 35);

  // 2. Prepare Table Data
  const tableColumn = ["Date", "Category", "Note", "Amount (VND)"];
  const tableRows = transactions.map(t => [
    dayjs(t.date).format('DD/MM/YYYY'),
    t.category,
    t.note || '-',
    `${t.type === 'EXPENSE' ? '-' : '+'}${t.amount.toLocaleString('vi-VN')}`
  ]);

  // 3. Generate Table
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 45,
    theme: 'striped',
    headStyles: { fillColor: [24, 144, 255] }, // Ant Design Blue
  });

  // 4. Save the PDF
  doc.save(`Statement_${walletName}_${dateStr}.pdf`);
};
