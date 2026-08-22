const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");

const generateExcel = async (transactions, res) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Transactions");

  sheet.columns = [
    { header: "Date", key: "date", width: 15 },
    { header: "Type", key: "type", width: 12 },
    { header: "Category", key: "category", width: 20 },
    { header: "Description", key: "description", width: 30 },
    { header: "Payment Method", key: "paymentMethod", width: 16 },
    { header: "Amount", key: "amount", width: 14 },
  ];

  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1E293B" },
  };
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

  transactions.forEach((t) => {
    sheet.addRow({
      date: new Date(t.date).toLocaleDateString(),
      type: t.type,
      category: t.category,
      description: t.description,
      paymentMethod: t.paymentMethod,
      amount: t.type === "expense" ? -t.amount : t.amount,
    });
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=transactions.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};

const generatePDF = (transactions, res) => {
  const doc = new PDFDocument({ margin: 40, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=transactions.pdf");

  doc.pipe(res);

  doc.fontSize(20).text("Transaction Report", { align: "center" });
  doc.moveDown();
  doc.fontSize(10).fillColor("gray").text(`Generated on ${new Date().toLocaleString()}`, { align: "center" });
  doc.moveDown(2);

  const tableTop = doc.y;
  const colWidths = [70, 60, 90, 140, 90, 70];
  const headers = ["Date", "Type", "Category", "Description", "Method", "Amount"];
  let x = doc.x;

  doc.fontSize(10).fillColor("black").font("Helvetica-Bold");
  headers.forEach((h, i) => {
    doc.text(h, x, tableTop, { width: colWidths[i], continued: false });
    x += colWidths[i];
  });

  doc.moveTo(doc.x, tableTop + 15).lineTo(560, tableTop + 15).stroke();
  let y = tableTop + 20;
  doc.font("Helvetica");

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((t) => {
    if (y > 750) {
      doc.addPage();
      y = 40;
    }
    x = 40;
    const row = [
      new Date(t.date).toLocaleDateString(),
      t.type,
      t.category,
      (t.description || "-").substring(0, 30),
      t.paymentMethod,
      `${t.type === "expense" ? "-" : "+"}${t.amount.toFixed(2)}`,
    ];
    row.forEach((cell, i) => {
      doc.fillColor(i === 5 ? (t.type === "expense" ? "red" : "green") : "black");
      doc.text(String(cell), x, y, { width: colWidths[i] });
      x += colWidths[i];
    });
    if (t.type === "income") totalIncome += t.amount;
    else totalExpense += t.amount;
    y += 18;
  });

  doc.moveTo(40, y + 5).lineTo(560, y + 5).stroke();
  doc.font("Helvetica-Bold").fillColor("black");
  doc.text(`Total Income: ${totalIncome.toFixed(2)}`, 40, y + 15);
  doc.text(`Total Expense: ${totalExpense.toFixed(2)}`, 40, y + 32);
  doc.text(`Net Balance: ${(totalIncome - totalExpense).toFixed(2)}`, 40, y + 49);

  doc.end();
};

module.exports = { generateExcel, generatePDF };
