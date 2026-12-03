/** Downloads rows as a CSV file (Excel opens it; BOM keeps non-ASCII text intact). */
export const downloadCsv = (fileName, headers, rows) => {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const text = [headers, ...rows].map((line) => line.map(escape).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};