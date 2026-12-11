import io
import logging
from typing import Dict, Any, List, Tuple
import pdfplumber
import pypdf

logger = logging.getLogger(__name__)


class PDFExtractorService:
    """
    Dual-engine PDF extraction service extracting structured tables and text
    from laboratory diagnostic reports.
    """

    @classmethod
    def extract_from_bytes(cls, file_bytes: bytes, filename: str = "report.pdf") -> Dict[str, Any]:
        """
        Extracts textual content and tabular matrices from PDF byte stream.
        """
        pages_data = []
        combined_text_list = []
        all_tables: List[List[List[str]]] = []
        extraction_engine = "pdfplumber"

        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                total_pages = len(pdf.pages)
                for idx, page in enumerate(pdf.pages):
                    page_num = idx + 1
                    
                    # 1. Extract text with layout preservation
                    page_text = page.extract_text(layout=False) or ""
                    if not page_text.strip():
                        # Try layout mode fallback
                        page_text = page.extract_text(layout=True) or ""
                    
                    combined_text_list.append(page_text)

                    # 2. Extract tables
                    tables = page.extract_tables() or []
                    clean_tables = []
                    for table in tables:
                        if table and len(table) > 1:
                            # Clean up None values and excessive whitespace
                            clean_table = [
                                [str(cell).strip() if cell is not None else "" for cell in row]
                                for row in table
                            ]
                            clean_tables.append(clean_table)
                            all_tables.append(clean_table)

                    pages_data.append({
                        "page_number": page_num,
                        "text": page_text,
                        "tables": clean_tables,
                    })

        except Exception as e:
            logger.warning(f"pdfplumber encountered error on {filename}: {e}. Falling back to pypdf.")
            extraction_engine = "pypdf_fallback"
            pages_data = []
            combined_text_list = []
            all_tables = []

            # Fallback to pypdf
            reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            total_pages = len(reader.pages)
            for idx, page in enumerate(reader.pages):
                page_text = page.extract_text() or ""
                combined_text_list.append(page_text)
                pages_data.append({
                    "page_number": idx + 1,
                    "text": page_text,
                    "tables": [],
                })

        combined_text = "\n\n".join(combined_text_list)

        return {
            "file_name": filename,
            "total_pages": total_pages,
            "combined_text": combined_text,
            "pages": pages_data,
            "tables": all_tables,
            "engine": extraction_engine,
            "char_count": len(combined_text),
        }
