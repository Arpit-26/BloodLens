import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors


def create_sample_blood_report(output_path: str = "sample_blood_report.pdf") -> str:
    """
    Generates a realistic clinical laboratory blood report PDF using ReportLab.
    """
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "LabTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#0D5C58"),
    )
    subtitle_style = ParagraphStyle(
        "LabSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#51625C"),
    )
    section_style = ParagraphStyle(
        "SectionHeader",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#181C1E"),
        spaceBefore=10,
        spaceAfter=4,
    )
    cell_style = ParagraphStyle(
        "TableCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#181C1E"),
    )
    cell_bold = ParagraphStyle(
        "TableCellBold",
        parent=cell_style,
        fontName="Helvetica-Bold",
    )
    cell_high = ParagraphStyle(
        "TableCellHigh",
        parent=cell_style,
        fontName="Helvetica-Bold",
        textColor=colors.HexColor("#B91C1C"),
    )
    cell_low = ParagraphStyle(
        "TableCellLow",
        parent=cell_style,
        fontName="Helvetica-Bold",
        textColor=colors.HexColor("#B45309"),
    )

    elements = []

    # 1. Header & Lab Title
    elements.append(Paragraph("CityCare Diagnostics & Clinical Pathology", title_style))
    elements.append(Paragraph("100 Healthcare Plaza, Suite 400 • CLIA ID: 22D0984128 • CAP Accredited", subtitle_style))
    elements.append(Spacer(1, 10))

    # 2. Patient Demographics & Report Meta Table
    meta_data = [
        [
            Paragraph("<b>Patient Name:</b> Johnathan Doe", cell_style),
            Paragraph("<b>Patient ID:</b> #CCD-8829", cell_style),
            Paragraph("<b>Collection Date:</b> 2026-09-18", cell_style),
        ],
        [
            Paragraph("<b>Age:</b> 42 Years", cell_style),
            Paragraph("<b>Gender:</b> Male", cell_style),
            Paragraph("<b>Report Date:</b> 2026-09-19", cell_style),
        ],
        [
            Paragraph("<b>Physician:</b> Dr. Sarah Jenkins, MD", cell_style),
            Paragraph("<b>Specimen:</b> Venous Blood (Serum)", cell_style),
            Paragraph("<b>Status:</b> Final Verified", cell_style),
        ],
    ]
    meta_table = Table(meta_data, colWidths=[180, 180, 180])
    meta_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F1F4F6")),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#BEC9C7")),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E6E8EB")),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(meta_table)
    elements.append(Spacer(1, 12))

    # Helper function to generate test tables
    def build_test_table(rows):
        table = Table(rows, colWidths=[170, 75, 45, 95, 155])
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0D5C58")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("ALIGN", (1, 1), (2, -1), "CENTER"),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E6E8EB")),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7FAFC")]),
        ]))
        return table

    header_row = [
        Paragraph("<b>Test / Analyte</b>", ParagraphStyle("Hdr", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>Result</b>", ParagraphStyle("Hdr", parent=cell_bold, textColor=colors.white, alignment=1)),
        Paragraph("<b>Flag</b>", ParagraphStyle("Hdr", parent=cell_bold, textColor=colors.white, alignment=1)),
        Paragraph("<b>Units</b>", ParagraphStyle("Hdr", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>Reference Interval</b>", ParagraphStyle("Hdr", parent=cell_bold, textColor=colors.white)),
    ]

    # --- PANEL 1: Complete Blood Count (CBC) ---
    elements.append(Paragraph("COMPLETE BLOOD COUNT (CBC WITH DIFFERENTIAL)", section_style))
    cbc_data = [header_row]
    cbc_tests = [
        ("White Blood Cell Count (WBC)", "6.8", "", "x10^3/uL", "4.0 - 11.0", cell_style),
        ("Red Blood Cell Count (RBC)", "4.85", "", "x10^6/uL", "4.2 - 5.9", cell_style),
        ("Hemoglobin", "14.2", "", "g/dL", "13.5 - 17.5", cell_style),
        ("Hematocrit", "42.1", "", "%", "38.0 - 50.0", cell_style),
        ("Mean Corpuscular Volume (MCV)", "88.0", "", "fL", "80.0 - 100.0", cell_style),
        ("Mean Corpuscular Hemoglobin (MCH)", "29.3", "", "pg", "27.0 - 33.0", cell_style),
        ("MCHC", "33.7", "", "g/dL", "32.0 - 36.0", cell_style),
        ("Red Cell Distribution Width (RDW)", "12.8", "", "%", "11.5 - 15.0", cell_style),
        ("Platelet Count", "245", "", "x10^3/uL", "150 - 450", cell_style),
        ("Neutrophils", "58.2", "", "%", "40.0 - 75.0", cell_style),
        ("Lymphocytes", "31.4", "", "%", "20.0 - 45.0", cell_style),
        ("Monocytes", "6.8", "", "%", "2.0 - 10.0", cell_style),
        ("Eosinophils", "2.9", "", "%", "1.0 - 6.0", cell_style),
        ("Basophils", "0.7", "", "%", "0.0 - 2.0", cell_style),
    ]
    for name, res, flag, unit, rng, style in cbc_tests:
        cbc_data.append([
            Paragraph(name, cell_style),
            Paragraph(res, style),
            Paragraph(flag, style),
            Paragraph(unit, cell_style),
            Paragraph(rng, cell_style),
        ])
    elements.append(build_test_table(cbc_data))
    elements.append(Spacer(1, 10))

    # --- PANEL 2: Comprehensive Metabolic Panel (CMP) ---
    elements.append(Paragraph("COMPREHENSIVE METABOLIC PANEL (CMP)", section_style))
    cmp_data = [header_row]
    cmp_tests = [
        ("Fasting Blood Glucose", "108", "H", "mg/dL", "70 - 99", cell_high),
        ("Blood Urea Nitrogen (BUN)", "16.0", "", "mg/dL", "7.0 - 20.0", cell_style),
        ("Serum Creatinine", "1.10", "", "mg/dL", "0.60 - 1.30", cell_style),
        ("Estimated GFR (eGFR)", "58.0", "L", "mL/min/1.73m2", "> 60.0", cell_low),
        ("Sodium", "140", "", "mmol/L", "135 - 145", cell_style),
        ("Potassium", "4.4", "", "mmol/L", "3.5 - 5.2", cell_style),
        ("Chloride", "101", "", "mmol/L", "96 - 106", cell_style),
        ("Carbon Dioxide (CO2)", "25", "", "mmol/L", "22 - 29", cell_style),
        ("Calcium", "9.4", "", "mg/dL", "8.5 - 10.2", cell_style),
        ("Total Protein", "7.1", "", "g/dL", "6.0 - 8.3", cell_style),
        ("Albumin", "4.2", "", "g/dL", "3.5 - 5.0", cell_style),
        ("Total Bilirubin", "0.8", "", "mg/dL", "0.2 - 1.2", cell_style),
        ("Alkaline Phosphatase (ALP)", "68", "", "U/L", "40 - 129", cell_style),
        ("Alanine Aminotransferase (ALT)", "54", "H", "U/L", "7 - 45", cell_high),
        ("Aspartate Aminotransferase (AST)", "38", "", "U/L", "8 - 48", cell_style),
    ]
    for name, res, flag, unit, rng, style in cmp_tests:
        cmp_data.append([
            Paragraph(name, cell_style),
            Paragraph(res, style),
            Paragraph(flag, style),
            Paragraph(unit, cell_style),
            Paragraph(rng, cell_style),
        ])
    elements.append(build_test_table(cmp_data))
    elements.append(Spacer(1, 10))

    # --- PANEL 3: Lipid & Micronutrient Profile ---
    elements.append(Paragraph("LIPID & MICRONUTRIENT PROFILE", section_style))
    lipid_data = [header_row]
    lipid_tests = [
        ("Total Cholesterol", "215", "H", "mg/dL", "< 200", cell_high),
        ("Triglycerides", "160", "H", "mg/dL", "< 150", cell_high),
        ("HDL Cholesterol", "48", "", "mg/dL", "> 40", cell_style),
        ("LDL Cholesterol", "135", "H", "mg/dL", "< 100", cell_high),
        ("Vitamin D (25-OH)", "19.5", "L", "ng/mL", "30.0 - 100.0", cell_low),
        ("Serum Ferritin", "145", "", "ng/mL", "30.0 - 400.0", cell_style),
        ("Thyroid Stimulating Hormone (TSH)", "2.10", "", "uIU/mL", "0.45 - 4.50", cell_style),
    ]
    for name, res, flag, unit, rng, style in lipid_tests:
        lipid_data.append([
            Paragraph(name, cell_style),
            Paragraph(res, style),
            Paragraph(flag, style),
            Paragraph(unit, cell_style),
            Paragraph(rng, cell_style),
        ])
    elements.append(build_test_table(lipid_data))

    # Build the PDF document
    doc.build(elements)
    print(f"Sample blood report successfully generated at: {output_path}")
    return output_path


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "sample_blood_report.pdf")
    create_sample_blood_report(out)
