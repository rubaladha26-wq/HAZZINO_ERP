
import ExcelJS from "exceljs";
import jsPDF from "jspdf";

const columns = [
  { header: "Employee ID", key: "employeeId", width: 18 },
  { header: "Employee Name", key: "employeeName", width: 25 },
  { header: "Department", key: "department", width: 20 },
  { header: "Present Days", key: "presentDays", width: 15 },
  { header: "Absent Days", key: "absentDays", width: 15 },
  { header: "Leave Days", key: "leaveDays", width: 15 },
  {
    header: "Approved Leave Records",
    key: "approvedLeaveRecords",
    width: 25
  },
  { header: "DSR Submitted", key: "dsrSubmitted", width: 18 }
];

// SAFE VALUE
const safeValue = (value) => value ?? "";

// DOWNLOAD EXCEL
export const downloadExcel = async (employees, month, year) => {
  if (!Array.isArray(employees) || employees.length === 0) {
    throw new Error("No employee records available for Excel export.");
  }

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "HR Management System";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("HR Report");

  sheet.columns = columns;

  sheet.addRows(
    employees.map((employee) => ({
      employeeId: safeValue(employee.employeeId),
      employeeName: safeValue(employee.employeeName),
      department: safeValue(employee.department),
      presentDays: safeValue(employee.presentDays),
      absentDays: safeValue(employee.absentDays),
      leaveDays: safeValue(employee.leaveDays),
      approvedLeaveRecords: safeValue(employee.approvedLeaveRecords),
      dsrSubmitted: safeValue(employee.dsrSubmitted)
    }))
  );

  // HEADER STYLE
  const headerRow = sheet.getRow(1);

  headerRow.font = {
    bold: true,
    color: { argb: "FFFFFFFF" }
  };

  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF2563EB" }
  };

  headerRow.alignment = {
    horizontal: "center",
    vertical: "middle"
  };

  headerRow.height = 25;

  // DATA ALIGNMENT
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      row.alignment = {
        vertical: "middle"
      };
    }
  });

  // FILTER
  sheet.autoFilter = {
    from: "A1",
    to: "H1"
  };

  // FREEZE HEADER
  sheet.views = [
    {
      state: "frozen",
      ySplit: 1
    }
  ];

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `HR-Report-${month}-${year}.xlsx`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
};

// DOWNLOAD PDF
export const downloadPDF = (employees, month, year) => {
  if (!Array.isArray(employees) || employees.length === 0) {
    throw new Error("No employee records available for PDF export.");
  }

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  pdf.setFontSize(16);
  pdf.setFont(undefined, "bold");

  pdf.text(
    `HR Attendance Report - ${month}/${year}`,
    14,
    15
  );

  const headers = [
    "Employee ID",
    "Employee",
    "Department",
    "Present",
    "Absent",
    "Leave",
    "Approved Leaves",
    "DSR"
  ];

  const rows = employees.map((employee) => [
    safeValue(employee.employeeId),
    safeValue(employee.employeeName),
    safeValue(employee.department),
    safeValue(employee.presentDays),
    safeValue(employee.absentDays),
    safeValue(employee.leaveDays),
    safeValue(employee.approvedLeaveRecords),
    safeValue(employee.dsrSubmitted)
  ]);

  const positions = [14, 43, 82, 119, 145, 168, 190, 238];

  const columnWidths = [27, 38, 36, 24, 21, 21, 45, 25];

  let y = 28;

  const drawHeader = () => {
    pdf.setFontSize(8);
    pdf.setFont(undefined, "bold");

    headers.forEach((header, index) => {
      pdf.text(
        header,
        positions[index],
        y
      );
    });

    pdf.setFont(undefined, "normal");
    y += 9;
  };

  drawHeader();

  rows.forEach((row) => {
    if (y > pageHeight - 15) {
      pdf.addPage();
      y = 20;
      drawHeader();
    }

    pdf.setFontSize(8);

    row.forEach((value, index) => {
      const text = String(value);

      const lines = pdf.splitTextToSize(
        text,
        columnWidths[index]
      );

      pdf.text(
        lines[0] || "",
        positions[index],
        y
      );
    });

    y += 8;
  });

  pdf.save(`HR-Report-${month}-${year}.pdf`);
};
