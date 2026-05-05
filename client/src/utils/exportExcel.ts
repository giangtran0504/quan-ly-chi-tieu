import * as XLSX from 'xlsx';
import dayjs from 'dayjs';

export const exportStatementToExcel = (walletName: string, transactions: any[], dateRange: any) => {
  // 1. Prepare and format the data for Excel rows
  const excelData = transactions.map(t => ({
    'Ngày': dayjs(t.date).format('DD/MM/YYYY'),
    'Hạng mục': t.category,
    'Ghi chú': t.note || '',
    'Loại': t.type === 'INCOME' ? 'Thu nhập' : 'Chi tiêu',
    'Số tiền (VND)': t.amount,
  }));

  // 2. Create a worksheet from our data
  const worksheet = XLSX.utils.json_to_sheet(excelData);

  // 3. Set column widths so it looks professional
  worksheet['!cols'] = [
    { wch: 15 }, // Date
    { wch: 20 }, // Category
    { wch: 30 }, // Note
    { wch: 15 }, // Type
    { wch: 20 }, // Amount
  ];

  // 4. Create a workbook and append the worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sao Kê');

  // 5. Generate file and trigger download
  const dateStr = dayjs().format('DD-MM-YYYY');
  XLSX.writeFile(workbook, `Statement_${walletName}_${dateStr}.xlsx`);
};
