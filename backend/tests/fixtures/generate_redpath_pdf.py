import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def generate_redpath_report_pdf(output_path: str):
    """
    Generates a PDF corresponding exactly to the Redpath Diagnostics report for ARPIT, 26Y Male.
    """
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        rightMargin=25,
        leftMargin=25,
        topMargin=25,
        bottomMargin=25,
    )
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "LabTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=15,
        leading=18,
        textColor=colors.HexColor("#7E1256"),
    )
    subtitle_style = ParagraphStyle(
        "LabSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#333333"),
    )
    panel_header_style = ParagraphStyle(
        "PanelHeader",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=14,
        textColor=colors.HexColor("#1A1A1A"),
        spaceBefore=8,
        spaceAfter=4,
    )
    cell_style = ParagraphStyle(
        "TableCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=10,
        textColor=colors.HexColor("#111111"),
    )
    cell_bold = ParagraphStyle(
        "TableCellBold",
        parent=cell_style,
        fontName="Helvetica-Bold",
    )
    meta_style = ParagraphStyle(
        "MetaCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=9.5,
        textColor=colors.HexColor("#222222"),
    )

    elements = []

    def add_header(page_title="HEMATOLOGY"):
        elements.append(Paragraph("redpath DIAGNOSTICS", title_style))
        elements.append(Paragraph("National Reference Laboratory in Mohali • NABL Accredited • ISO 15189:2022", subtitle_style))
        elements.append(Spacer(1, 6))

        meta_rows = [
            [
                Paragraph("<b>Barcode No:</b> 200018601", meta_style),
                Paragraph("<b>UHID/Reg No.:</b> 138085", meta_style),
                Paragraph("<b>Reg Date:</b> 07-Jul-2026 17:06", meta_style),
            ],
            [
                Paragraph("<b>Patient Name:</b> ARPIT", meta_style),
                Paragraph("<b>Age/Sex:</b> 26Y 0M 0D/Male", meta_style),
                Paragraph("<b>Sample Coll. Date:</b> 07-Jul-2026 20:35", meta_style),
            ],
            [
                Paragraph("<b>Visit No:</b> RPD137398", meta_style),
                Paragraph("<b>Refered By:</b> SELF", meta_style),
                Paragraph("<b>Report Date:</b> 07-Jul-2026 21:39", meta_style),
            ],
        ]
        meta_table = Table(meta_rows, colWidths=[180, 180, 180])
        meta_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8F9FA")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CCCCCC")),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#EAEAEA")),
            ("TOPPADDING", (0, 0), (-1, -1), 2),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ]))
        elements.append(meta_table)
        elements.append(Spacer(1, 4))
        elements.append(Paragraph(f"<b>{page_title} - REDPATH PREVENTIVE HEALTH RP07</b>", panel_header_style))

    def make_table(rows):
        t = Table(rows, colWidths=[240, 75, 75, 150])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E8EAF6")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1A237E")),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("ALIGN", (1, 1), (2, -1), "CENTER"),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
            ("TOPPADDING", (0, 0), (-1, -1), 2),
            ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#D1D5DB")),
        ]))
        return t

    # PAGE 1: COVER
    elements.append(Paragraph("redpath DIAGNOSTICS", title_style))
    elements.append(Paragraph("National Reference Laboratory in Mohali • NABL Accredited", subtitle_style))
    elements.append(Spacer(1, 40))
    elements.append(Paragraph("<b>Booking ID:</b> RPD137398", panel_header_style))
    elements.append(Paragraph("<b>Patient Name:</b> ARPIT", panel_header_style))
    elements.append(Paragraph("<b>Demographics:</b> Male, 26Yrs", panel_header_style))
    elements.append(Paragraph("<b>Sample Collection Date:</b> 07/July/2026", panel_header_style))
    elements.append(Spacer(1, 30))
    elements.append(Paragraph("Committed to Precision, Innovation, and Excellence in Diagnostic Healthcare.", subtitle_style))
    elements.append(PageBreak())

    # PAGE 2: CBC (COMPLETE BLOOD COUNT)
    add_header("HEMATOLOGY")
    cbc_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("Haemoglobin (Hb)", cell_style), Paragraph("15.1", cell_style), Paragraph("g/dL", cell_style), Paragraph("13.0-17.0", cell_style)],
        [Paragraph("RBC Count (Red Blood Cell Count)", cell_style), Paragraph("4.7", cell_style), Paragraph("10^6/uL", cell_style), Paragraph("4.5–5.5", cell_style)],
        [Paragraph("Packed Cell Volume (PCV)/Hematocrit (HCT)", cell_style), Paragraph("44.5", cell_style), Paragraph("%", cell_style), Paragraph("40.0-50.0", cell_style)],
        [Paragraph("Mean Corpuscular Volume (MCV)", cell_style), Paragraph("94.6", cell_style), Paragraph("fL", cell_style), Paragraph("83 - 101", cell_style)],
        [Paragraph("Mean Corpuscular Hemoglobin (MCH)", cell_style), Paragraph("32.2", cell_style), Paragraph("pg/cell", cell_style), Paragraph("27 - 32", cell_style)],
        [Paragraph("Mean Corpuscular Hb concentration (MCHC)", cell_style), Paragraph("33.93", cell_style), Paragraph("g/dL", cell_style), Paragraph("31.5 - 34.5", cell_style)],
        [Paragraph("Red Blood Cell Distribution Width Cofficient of Variation (RDW-CV)", cell_style), Paragraph("14.4", cell_style), Paragraph("%", cell_style), Paragraph("11.6 - 14.0", cell_style)],
        [Paragraph("Total Leukocyte Count (TLC/WBC COUNT)", cell_style), Paragraph("5.70", cell_style), Paragraph("10^3/µL", cell_style), Paragraph("4.00-10.0", cell_style)],
        [Paragraph("Neutrophils Count", cell_style), Paragraph("65.6", cell_style), Paragraph("%", cell_style), Paragraph("40.0-80.0", cell_style)],
        [Paragraph("Lymphocytes Count", cell_style), Paragraph("24.7", cell_style), Paragraph("%", cell_style), Paragraph("20.0-40.0", cell_style)],
        [Paragraph("Monocytes Count", cell_style), Paragraph("4.4", cell_style), Paragraph("%", cell_style), Paragraph("2.0- 10.0", cell_style)],
        [Paragraph("Eosinophils Count", cell_style), Paragraph("4.5", cell_style), Paragraph("%", cell_style), Paragraph("1.0 - 6.0", cell_style)],
        [Paragraph("Basophils Count", cell_style), Paragraph("0.8", cell_style), Paragraph("%", cell_style), Paragraph("0.0 - 2.0", cell_style)],
        [Paragraph("Absolute Neutrophil Count", cell_style), Paragraph("3.74", cell_style), Paragraph("10^3/µL", cell_style), Paragraph("2.00-7.00", cell_style)],
        [Paragraph("Absolute Lymphocyte Count", cell_style), Paragraph("1.41", cell_style), Paragraph("10^3/µL", cell_style), Paragraph("1.00-3.00", cell_style)],
        [Paragraph("Absolute Monocyte Count", cell_style), Paragraph("0.25", cell_style), Paragraph("10^3/ul", cell_style), Paragraph("0.20 - 1.00", cell_style)],
        [Paragraph("Absolute Eosinophils Count", cell_style), Paragraph("0.26", cell_style), Paragraph("10^3/ul", cell_style), Paragraph("0.02-0.50", cell_style)],
        [Paragraph("Absolute Basophil Count", cell_style), Paragraph("0.05", cell_style), Paragraph("10^3/µL", cell_style), Paragraph("0.0-0.10", cell_style)],
        [Paragraph("Platelet Count", cell_style), Paragraph("243", cell_style), Paragraph("10^3/µL", cell_style), Paragraph("150-410", cell_style)],
        [Paragraph("Mean Platelet Volume (MPV)", cell_style), Paragraph("10.2", cell_style), Paragraph("fL", cell_style), Paragraph("7.10-12.50", cell_style)],
        [Paragraph("Plateletcrit (PCT)", cell_style), Paragraph("0.25", cell_style), Paragraph("%", cell_style), Paragraph("0.18 - 0.39", cell_style)],
        [Paragraph("Platelet Distribution Width (PDW)", cell_style), Paragraph("17.4", cell_style), Paragraph("fL", cell_style), Paragraph("8.30-18.0", cell_style)],
    ]
    elements.append(make_table(cbc_rows))
    elements.append(PageBreak())

    # PAGE 3: GLYCOSYLATED HEMOGLOBIN (HbA1c) & ESR
    add_header("HEMATOLOGY & DIABETES")
    hba1c_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("HbA1c (Glycosylated Hemoglobin)", cell_style), Paragraph("4.28", cell_style), Paragraph("%", cell_style), Paragraph("Normal : Less than 5.7", cell_style)],
        [Paragraph("Estimated Average Glucose", cell_style), Paragraph("76.14", cell_style), Paragraph("mg/dL", cell_style), Paragraph("70-126", cell_style)],
        [Paragraph("IFCC HbA1C (hemoglobin A1c)", cell_style), Paragraph("23", cell_style), Paragraph("mmol/mol", cell_style), Paragraph("20-42 mmol/mol", cell_style)],
        [Paragraph("Erythrocyte Sedimentation Rate (ESR)", cell_style), Paragraph("10", cell_style), Paragraph("mm/1st hr.", cell_style), Paragraph("0 - 15", cell_style)],
    ]
    elements.append(make_table(hba1c_rows))
    elements.append(PageBreak())

    # PAGE 4: CLINICAL BIOCHEMISTRY - KFT & CRP
    add_header("CLINICAL BIOCHEMISTRY - KFT")
    kft_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("C-REACTIVE PROTEIN (CRP)", cell_style), Paragraph("0.1", cell_style), Paragraph("mg/L", cell_style), Paragraph("0 - 6.0", cell_style)],
        [Paragraph("Blood Urea", cell_style), Paragraph("30.00", cell_style), Paragraph("mg/dL", cell_style), Paragraph("16.8 - 43.2 mg/dL", cell_style)],
        [Paragraph("Blood Urea Nitrogen (BUN)", cell_style), Paragraph("14.02", cell_style), Paragraph("mg/dL", cell_style), Paragraph("8.0 - 24.0 mg/dL", cell_style)],
        [Paragraph("Serum Creatinine", cell_style), Paragraph("0.97", cell_style), Paragraph("mg/dL", cell_style), Paragraph("0.6-1.3", cell_style)],
        [Paragraph("Uric Acid (UA)", cell_style), Paragraph("4.93", cell_style), Paragraph("mg/dL", cell_style), Paragraph("3.6-8.2", cell_style)],
        [Paragraph("Total Calcium", cell_style), Paragraph("9.30", cell_style), Paragraph("mg/dL", cell_style), Paragraph("8.8-10.6", cell_style)],
        [Paragraph("Phosphorus -serum", cell_style), Paragraph("4.01", cell_style), Paragraph("mg/dL", cell_style), Paragraph("2.5-4.5", cell_style)],
        [Paragraph("Bun/ Creatinine Ratio", cell_style), Paragraph("14.45", cell_style), Paragraph("Ratio", cell_style), Paragraph("10:1 to 20:1", cell_style)],
        [Paragraph("Sodium (Na+)", cell_style), Paragraph("139.70", cell_style), Paragraph("mEq/L", cell_style), Paragraph("136- 142", cell_style)],
        [Paragraph("Potassium (K+)", cell_style), Paragraph("3.86", cell_style), Paragraph("mEq/L", cell_style), Paragraph("3.8 - 5.0", cell_style)],
        [Paragraph("Serum Chloride (Cl-)", cell_style), Paragraph("101.80", cell_style), Paragraph("mEq/L", cell_style), Paragraph("98 - 107", cell_style)],
        [Paragraph("eGFR", cell_style), Paragraph("99.43", cell_style), Paragraph("mL/min/1.73m2", cell_style), Paragraph(">90", cell_style)],
    ]
    elements.append(make_table(kft_rows))
    elements.append(PageBreak())

    # PAGE 5: LIVER FUNCTION TEST (ADVANCE LFT)
    add_header("CLINICAL BIOCHEMISTRY - LFT")
    lft_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("Bilirubin Total", cell_style), Paragraph("1.06", cell_style), Paragraph("mg/dL", cell_style), Paragraph("0.1 - 1.2 mg/dL", cell_style)],
        [Paragraph("Bilirubin Direct (Conjugated)", cell_style), Paragraph("0.23", cell_style), Paragraph("mg/dl", cell_style), Paragraph("0 - 0.4 mg/dL", cell_style)],
        [Paragraph("Bilirubin (Indirect)", cell_style), Paragraph("0.83", cell_style), Paragraph("mg/dL", cell_style), Paragraph("0.1 - 1.0mg/dL", cell_style)],
        [Paragraph("Aspartate Transaminase (AST/SGOT)", cell_style), Paragraph("42.50", cell_style), Paragraph("U/L", cell_style), Paragraph("0 - 40 U/L", cell_style)],
        [Paragraph("Alanine Amino Transferase (ALT/SGPT)", cell_style), Paragraph("24.00", cell_style), Paragraph("U/L", cell_style), Paragraph("0 - 45 U/L", cell_style)],
        [Paragraph("Alkaline Phosphatase (ALP)", cell_style), Paragraph("60", cell_style), Paragraph("U/L", cell_style), Paragraph("30 - 120 U/L", cell_style)],
        [Paragraph("Total Protein", cell_style), Paragraph("7.61", cell_style), Paragraph("g/dL", cell_style), Paragraph("6.6–8.3 g/dL", cell_style)],
        [Paragraph("Serum Albumin", cell_style), Paragraph("4.69", cell_style), Paragraph("g/dL", cell_style), Paragraph("3.5–5.3g/dL", cell_style)],
        [Paragraph("Serum Globulin", cell_style), Paragraph("2.92", cell_style), Paragraph("g/dL", cell_style), Paragraph("2.3 – 3.50g/dL", cell_style)],
        [Paragraph("Gamma Glutamyl Transferase (GGT)", cell_style), Paragraph("21.8", cell_style), Paragraph("U/L", cell_style), Paragraph("11 -61.0 U/L", cell_style)],
        [Paragraph("SGOT/SGPT Ratio", cell_style), Paragraph("1.77", cell_style), Paragraph("Ratio", cell_style), Paragraph("0.00 - 3.50", cell_style)],
        [Paragraph("Albumin/Globulin Ratio (A/G)", cell_style), Paragraph("1.61", cell_style), Paragraph("Ratio", cell_style), Paragraph("1.0 - 2.1", cell_style)],
    ]
    elements.append(make_table(lft_rows))
    elements.append(PageBreak())

    # PAGE 6: LIPID PROFILE
    add_header("CLINICAL BIOCHEMISTRY - LIPID PROFILE")
    lipid_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("Total Cholesterol", cell_style), Paragraph("128.80", cell_style), Paragraph("mg/dL", cell_style), Paragraph("Desirable <200", cell_style)],
        [Paragraph("Triglycerides (Tg)", cell_style), Paragraph("72.20", cell_style), Paragraph("mg/dL", cell_style), Paragraph("Normal <150", cell_style)],
        [Paragraph("HDL Cholesterol", cell_style), Paragraph("43.60", cell_style), Paragraph("mg/dL", cell_style), Paragraph("Low < 40, High > 50", cell_style)],
        [Paragraph("LDL Cholesterol", cell_style), Paragraph("70.76", cell_style), Paragraph("mg/dL", cell_style), Paragraph("< 100 : Normal", cell_style)],
        [Paragraph("VLDL - Cholesterol", cell_style), Paragraph("14.44", cell_style), Paragraph("mg/dL", cell_style), Paragraph("< 30.0", cell_style)],
        [Paragraph("Non HDL Cholesterol", cell_style), Paragraph("85.20", cell_style), Paragraph("mg/dL", cell_style), Paragraph("< 130", cell_style)],
        [Paragraph("Cholestrol/HDL-Cholestrol Ratio", cell_style), Paragraph("2.95", cell_style), Paragraph("mg/dL", cell_style), Paragraph("0.1-4.97", cell_style)],
    ]
    elements.append(make_table(lipid_rows))
    elements.append(PageBreak())

    # PAGE 7: IRON PROFILE
    add_header("CLINICAL BIOCHEMISTRY - IRON PROFILE")
    iron_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("Iron", cell_style), Paragraph("91.60", cell_style), Paragraph("ug/dL", cell_style), Paragraph("45-158", cell_style)],
        [Paragraph("Total Iron Binding Capacity-(TIBC)", cell_style), Paragraph("298.50", cell_style), Paragraph("µg/dL", cell_style), Paragraph("240.0-450.0", cell_style)],
        [Paragraph("Unsaturated Iron Binding Capacity (UIBC)", cell_style), Paragraph("206.90", cell_style), Paragraph("µg/dL", cell_style), Paragraph("120.0-347.0", cell_style)],
        [Paragraph("% Transferrin Saturation", cell_style), Paragraph("30.69", cell_style), Paragraph("%", cell_style), Paragraph("13.0-45.0", cell_style)],
        [Paragraph("Transferrin", cell_style), Paragraph("211.70", cell_style), Paragraph("mg/dL", cell_style), Paragraph("170.0 - 370.0", cell_style)],
    ]
    elements.append(make_table(iron_rows))
    elements.append(PageBreak())

    # PAGE 8: IMMUNOLOGY (VITAMINS & THYROID)
    add_header("IMMUNOLOGY - VITAMINS & THYROID")
    immuno_rows = [
        [Paragraph("<b>Test Name</b>", cell_bold), Paragraph("<b>Result</b>", cell_bold), Paragraph("<b>Unit</b>", cell_bold), Paragraph("<b>Bio.Ref.Range</b>", cell_bold)],
        [Paragraph("Vitamin B-12 (Methylcobalamin)", cell_style), Paragraph("174.00", cell_style), Paragraph("pg/mL", cell_style), Paragraph("200 - 1000 pg/mL", cell_style)],
        [Paragraph("Vitamin D", cell_style), Paragraph("14.86", cell_style), Paragraph("ng/mL", cell_style), Paragraph("30 - 100", cell_style)],
        [Paragraph("Triiodothyronine (T3)", cell_style), Paragraph("1.02", cell_style), Paragraph("ng/mL", cell_style), Paragraph("0.8 - 2.0 ng/mL", cell_style)],
        [Paragraph("Thyroxine (T4)", cell_style), Paragraph("9.63", cell_style), Paragraph("µg/dL", cell_style), Paragraph("5.5 - 12.5 µg/dL", cell_style)],
        [Paragraph("Thyroid Stimulating Hormone", cell_style), Paragraph("3.91", cell_style), Paragraph("µIU/ml", cell_style), Paragraph("0.5 - 5.0 µIU/ml", cell_style)],
    ]
    elements.append(make_table(immuno_rows))

    doc.build(elements)
    print(f"Redpath report PDF generated at: {output_path}")


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "redpath_arpit_blood_report.pdf")
    generate_redpath_report_pdf(out)
