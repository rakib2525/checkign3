const PDFDocument = require("pdfkit");

function generateInvoicePDF(invoice, user) {
  const doc = new PDFDocument({ margin: 50 });

  // =========================
  // 🔥 HEADER
  // =========================
  doc
    .fontSize(22)
    .fillColor("#2563eb")
    .text("RAKIB PANEL", { align: "center" });

  doc
    .fontSize(14)
    .fillColor("#000")
    .text("Invoice", { align: "center" });

  doc.moveDown(2);

  // =========================
  // 📄 INVOICE INFO
  // =========================
  doc.fontSize(12).fillColor("#000");

  doc.text(`Invoice ID: ${invoice.invoiceId || invoice._id}`);
  doc.text(`Date: ${new Date(invoice.createdAt).toLocaleString()}`);

  if (invoice.period) {
    doc.text(`Period: ${invoice.period.toUpperCase()}`);
  }

  doc.moveDown();

  // =========================
  // 👤 USER INFO
  // =========================
  doc.fontSize(13).text("User Information", { underline: true });
  doc.moveDown(0.5);

  doc.fontSize(11);
  doc.text(`Name: ${user?.name || "N/A"}`);
  doc.text(`Email: ${user?.email || "N/A"}`);

  doc.moveDown();

  // =========================
  // 💰 WITHDRAW DETAILS
  // =========================
  doc.fontSize(13).text("Withdraw Details", { underline: true });
  doc.moveDown(0.5);

  doc.fontSize(11);

  doc.text(`Amount: $${Number(invoice.amount || 0).toFixed(2)}`);
  doc.text(`Method: ${invoice.method || "-"}`);
  doc.text(`Account: ${invoice.account || "-"}`);

  doc.moveDown();

  // =========================
  // ✅ STATUS
  // =========================
  doc
    .fontSize(12)
    .fillColor("green")
    .text(`Status: ${invoice.status?.toUpperCase() || "PAID"} ✅`);

  doc.fillColor("#000");

  doc.moveDown(2);

  // =========================
  // 📌 FOOTER
  // =========================
  doc
    .fontSize(10)
    .fillColor("#6b7280")
    .text("This is a system generated invoice.", { align: "center" });

  doc.moveDown(0.5);

  doc
    .fontSize(11)
    .fillColor("#000")
    .text("Thank you for using Rakib Panel 🚀", {
      align: "center"
    });

  return doc;
}

module.exports = generateInvoicePDF;