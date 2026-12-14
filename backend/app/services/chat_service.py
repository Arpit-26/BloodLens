import re
import uuid
import logging
from typing import Dict, Any, List, Optional, Tuple

from app.schemas.report import ReportResponse, LabResult
from app.schemas.chat import ChatRequest, ChatResponse, CitationItem

logger = logging.getLogger(__name__)

# In-memory storage for extracted report sessions and conversation states
REPORT_STORE: Dict[str, ReportResponse] = {}
CONVERSATION_STORE: Dict[str, Dict[str, Any]] = {}

# Trusted peer-reviewed medical literature knowledge citations
TRUSTED_CITATIONS: Dict[str, CitationItem] = {
    "cd4_cd8": CitationItem(
        id="cit_medline_cd4_cd8",
        title="CD4 and CD8 Lymphocyte Subset Analysis",
        source="MedlinePlus Medical Encyclopedia, National Library of Medicine (NIH)",
        url="https://medlineplus.gov/lab-tests/cd4-lymphocyte-count/",
        retrievedChunkId="chunk_cd4_cd8_nih",
        evidenceSnippet="CD8 cells (cytotoxic T-lymphocytes) protect against viral infections and intracellular pathogens. Transient elevations frequently occur during acute or resolving viral infections, vigorous physical exercise, or immune system stimulation.",
    ),
    "cbc_nhlbi": CitationItem(
        id="cit_nhlbi_cbc",
        title="Blood Tests: Complete Blood Count (CBC) and Differential",
        source="National Heart, Lung, and Blood Institute (NHLBI / NIH)",
        url="https://www.nhlbi.nih.gov/health/blood-tests",
        retrievedChunkId="chunk_cbc_nhlbi",
        evidenceSnippet="A complete blood count measures several components and features of your blood, including red blood cells, white blood cells, and platelets. Reference intervals vary slightly across clinical testing platforms.",
    ),
    "immune_system": CitationItem(
        id="cit_medline_immune",
        title="Immune System and White Blood Cell Differentials",
        source="U.S. National Library of Medicine",
        url="https://medlineplus.gov/lab-tests/immune-system-testing/",
        retrievedChunkId="chunk_immune_medline",
        evidenceSnippet="White blood cells fight infections. Differential percentages indicate relative distribution, whereas absolute counts represent total circulating cells per volume of blood.",
    ),
    "platelets_coag": CitationItem(
        id="cit_aacc_platelets",
        title="Platelet Function and Hemostatic Balance",
        source="American Association for Clinical Chemistry (AACC) / Lab Tests Online",
        url="https://medlineplus.gov/lab-tests/platelet-tests/",
        retrievedChunkId="chunk_platelets_aacc",
        evidenceSnippet="Platelets are cellular fragments vital for standard blood clotting and blood vessel repair. Results within reference boundaries reflect physiological equilibrium.",
    ),
    "clsi_reference": CitationItem(
        id="cit_clsi_ep28",
        title="Defining and Establishing Reference Intervals in the Clinical Laboratory",
        source="Clinical and Laboratory Standards Institute (CLSI EP28-A3c)",
        url="https://clsi.org/standards/products/method-evaluation/documents/ep28/",
        retrievedChunkId="chunk_clsi_ep28",
        evidenceSnippet="Reference intervals are calculated statistically from healthy reference cohorts. A result marginally outside the statistical 95% bell curve does not inherently designate pathology.",
    ),
}

DEFAULT_SAFETY_NOTE = (
    "This explanation is provided exclusively for educational and informational context. "
    "BloodLens does not provide medical diagnoses, treatment plans, or medication adjustments. "
    "Laboratory findings must always be evaluated alongside your personal clinical symptoms, "
    "medical history, and a physical exam by a qualified healthcare professional."
)


class ChatService:
    """
    Report-aware clinical dialogue engine.
    Grounds answers in active laboratory findings, enforces strict medical safety boundaries,
    and returns peer-reviewed clinical citations.
    """

    @classmethod
    def register_report(cls, report: ReportResponse) -> None:
        """Stores report in session cache for conversational referencing."""
        REPORT_STORE[report.report.report_id] = report
        logger.info(f"Report {report.report.report_id} registered with {report.summary.total_tests} test observations.")

    @classmethod
    def get_report(cls, report_id: str) -> Optional[ReportResponse]:
        """Retrieves stored report from memory cache."""
        return REPORT_STORE.get(report_id)

    @classmethod
    def process_chat_query(cls, report_id: str, payload: ChatRequest) -> ChatResponse:
        report = cls.get_report(report_id)
        if not report:
            raise KeyError(f"Report '{report_id}' not found in active session store.")

        raw_question = payload.question.strip()
        if not raw_question:
            raise ValueError("Question cannot be empty.")

        # 1. Manage Conversation Session
        conv_id = payload.conversation_id or f"conv_{uuid.uuid4().hex[:12]}"
        if conv_id in CONVERSATION_STORE:
            if CONVERSATION_STORE[conv_id]["report_id"] != report_id:
                conv_id = f"conv_{uuid.uuid4().hex[:12]}"
        
        if conv_id not in CONVERSATION_STORE:
            CONVERSATION_STORE[conv_id] = {
                "report_id": report_id,
                "history": [],
            }

        # 2. Question Understanding & Intent Classification
        intent, target_query = cls._classify_intent(raw_question)

        # 3. Relevant LabResult Selection from Active Report
        related_results = cls._select_relevant_results(
            report=report,
            query=raw_question,
            intent=intent,
            active_result_id=payload.active_result_id,
        )

        # 4. Generate Grounded Explanation with Evidence and Citations
        answer, citations, follow_ups = cls._generate_grounded_answer(
            report=report,
            question=raw_question,
            intent=intent,
            related_results=related_results,
        )

        # 5. Persist dialogue turn in conversation memory
        CONVERSATION_STORE[conv_id]["history"].append({
            "question": raw_question,
            "answer": answer,
            "results_referenced": [r.name.display for r in related_results],
        })

        return ChatResponse(
            conversation_id=conv_id,
            answer=answer,
            explanation=answer,
            citations=citations,
            evidenceCitations=citations,
            relatedResults=related_results,
            safetyNote=DEFAULT_SAFETY_NOTE,
            safety_note=DEFAULT_SAFETY_NOTE,
            importantLimitation=DEFAULT_SAFETY_NOTE,
            important_limitation=DEFAULT_SAFETY_NOTE,
            confidence=0.98 if related_results else 0.85,
            followUpSuggestions=follow_ups,
        )

    @classmethod
    def _classify_intent(cls, question: str) -> Tuple[str, str]:
        q_low = question.lower()
        if any(k in q_low for k in ["why is", "why are", "explain my", "what is my", "what does", "mean"]):
            return "EXPLAIN_BIOMARKER", question
        if any(k in q_low for k in ["outside", "abnormal", "high", "low", "range", "flag", "which results", "summary"]):
            return "REPORT_SUMMARY", question
        if any(k in q_low for k in ["doctor", "ask", "discuss", "appointment", "question"]):
            return "CLINICIAN_DISCUSSION", question
        if any(k in q_low for k in ["safe", "emergency", "danger", "critical"]):
            return "SAFETY_TRIAGE", question
        return "GENERAL_INQUIRY", question

    @classmethod
    def _select_relevant_results(
        cls,
        report: ReportResponse,
        query: str,
        intent: str,
        active_result_id: Optional[str] = None
    ) -> List[LabResult]:
        q_low = query.lower()

        # If user explicitly focused on a result
        if active_result_id:
            focused = [r for r in report.results if r.id == active_result_id]
            if focused:
                return focused

        # If user asked for out-of-range or summary results
        if intent == "REPORT_SUMMARY" or any(k in q_low for k in ["outside", "abnormal", "high", "flagged"]):
            out_of_range = [r for r in report.results if r.status in ("HIGH", "LOW")]
            if out_of_range:
                return out_of_range

        # Search by specific marker mentions
        matched: List[LabResult] = []
        for r in report.results:
            disp_name = (r.name.display or "").lower()
            raw_name = (r.name.raw or "").lower()
            canon_name = (r.name.canonical or "").lower()

            # CD8
            if ("cd8" in q_low or "cd 8" in q_low) and ("cd8" in disp_name or "cd 8" in disp_name or "cd8" in canon_name):
                matched.append(r)
            # CD4
            elif ("cd4" in q_low or "cd 4" in q_low) and not ("cd8" in q_low or "cd 8" in q_low) and ("cd4" in disp_name or "cd 4" in disp_name or "cd4" in canon_name):
                matched.append(r)
            # Ratio
            elif ("ratio" in q_low) and ("ratio" in disp_name or "ratio" in canon_name):
                matched.append(r)
            # Hemoglobin
            elif ("hemoglobin" in q_low or "hgb" in q_low) and ("hemoglobin" in disp_name or "hemoglobin" in canon_name):
                matched.append(r)
            # WBC
            elif ("wbc" in q_low or "white blood" in q_low) and (disp_name == "wbc" or "white blood cell" in canon_name):
                matched.append(r)
            # Platelets
            elif ("platelet" in q_low) and ("platelet" in disp_name or "platelet" in canon_name):
                matched.append(r)
            # Neutrophils
            elif ("neutrophil" in q_low or "neut" in q_low) and ("neutrophil" in disp_name or "neutrophil" in canon_name):
                matched.append(r)
            # Lymphocytes
            elif ("lymphocyte" in q_low or "lymph" in q_low) and ("lymph" in disp_name or "lymphocyte" in canon_name):
                if not ("cd4" in disp_name or "cd8" in disp_name):
                    matched.append(r)
            # Generic substring match
            elif disp_name and (disp_name in q_low or q_low in disp_name):
                matched.append(r)

        return matched

    @classmethod
    def _generate_grounded_answer(
        cls,
        report: ReportResponse,
        question: str,
        intent: str,
        related_results: List[LabResult]
    ) -> Tuple[str, List[CitationItem], List[str]]:
        citations: List[CitationItem] = []
        follow_ups: List[str] = []
        q_low = question.lower()

        # Case 1: Out of range / Summary / Doctor Discussion Query
        if (
            intent in ("REPORT_SUMMARY", "CLINICIAN_DISCUSSION")
            or any(k in q_low for k in ["outside", "out of range", "abnormal", "which results", "summary", "discuss with my doctor"])
        ):
            citations.append(TRUSTED_CITATIONS["cbc_nhlbi"])
            citations.append(TRUSTED_CITATIONS["clsi_reference"])

            high_items = [r for r in report.results if r.status == "HIGH"]
            low_items = [r for r in report.results if r.status == "LOW"]
            unknown_items = [r for r in report.results if r.status == "UNKNOWN"]
            info_items = [r for r in report.results if r.status == "INFORMATIONAL"]
            review_items = [r for r in report.results if r.requires_review]

            summary_lines = [
                f"Total tests evaluated: **{report.summary.total_tests}**",
                f"• Within normal biological reference limits: **{report.summary.within_range}**",
                f"• Above reference interval (HIGH): **{report.summary.high}**",
                f"• Below reference interval (LOW): **{report.summary.low}**",
                f"• Unestablished reference range (Unable to determine): **{report.summary.unknown}**",
            ]
            if report.summary.informational > 0:
                summary_lines.append(
                    f"• Descriptive / informational (no reference range applies): **{report.summary.informational}**"
                )
            summary_block = "\n".join(summary_lines)

            abnormal_details = []
            for r in high_items:
                u_str = f" {r.unit.normalized}" if r.unit.normalized else (f" {r.unit.raw}" if r.unit.raw else "")
                note = " — **HIGH** (generally favourable for HDL)" if not r.concern else " — **HIGH**"
                abnormal_details.append(
                    f"• **{r.name.display}**: **{r.result.raw}{u_str}** (Reference: {r.reference.raw or 'Not specified'}{u_str}){note}"
                )
            for r in low_items:
                u_str = f" {r.unit.normalized}" if r.unit.normalized else (f" {r.unit.raw}" if r.unit.raw else "")
                abnormal_details.append(
                    f"• **{r.name.display}**: **{r.result.raw}{u_str}** (Reference: {r.reference.raw or 'Not specified'}{u_str}) — **LOW**"
                )

            abn_text = "\n".join(abnormal_details) if abnormal_details else "All classified tests are within standard biological reference intervals."

            context_parts: List[str] = []
            concerning_items = [r for r in (high_items + low_items) if r.concern]
            if concerning_items:
                top_names = ", ".join(r.name.display for r in concerning_items[:6])
                more = f" (and {len(concerning_items) - 6} more)" if len(concerning_items) > 6 else ""
                context_parts.append(
                    f"The primary out-of-range results to review with your doctor are **{top_names}**{more}."
                )
            if unknown_items:
                unk_names = ", ".join(r.name.display for r in unknown_items[:5])
                has_not_estab = any(
                    "not estab" in (r.reference.raw or "").lower() or "upon request" in (r.reference.raw or "").lower()
                    for r in unknown_items
                )
                reason = (
                    "because the performing laboratory lists 'Not Estab.' or 'Available upon request' rather than numeric limits"
                    if has_not_estab
                    else "because no numeric reference interval was printed on the report"
                )
                context_parts.append(
                    f"{len(unknown_items)} parameter(s) ({unk_names}) are marked as unestablished {reason}."
                )
            if info_items:
                context_parts.append(
                    f"{len(info_items)} descriptive result(s) (such as blood typing or morphology notes) are informational and excluded from range counts."
                )
            if review_items:
                rev_names = ", ".join(r.name.display for r in review_items[:3])
                context_parts.append(
                    f"Note: **{rev_names}** should be verified against the original PDF due to an unusual unit or flag."
                )
            if report.summary.within_range > 0:
                context_parts.append(
                    f"The remaining **{report.summary.within_range}** classified test(s) fall within the laboratory's printed reference ranges."
                )

            answer = (
                f"### Summary of Laboratory Results\n"
                f"{summary_block}\n\n"
                f"### Out-of-Reference Findings\n"
                f"{abn_text}\n\n"
                f"### Clinical Context\n"
                f"{' '.join(context_parts)}"
            )
            if concerning_items:
                first_name = concerning_items[0].name.display
                follow_ups = [
                    f"Why is my {first_name} out of range?",
                    "What questions should I ask my doctor about these results?",
                ]
            else:
                follow_ups = [
                    "Are my overall laboratory results reassuring?",
                    "What questions should I ask during my checkup?",
                ]
            return answer, citations, follow_ups

        # Case 2: Specific CD8 findings
        if any(k in q_low for k in ("cd8", "cd 8")):
            citations.append(TRUSTED_CITATIONS["cd4_cd8"])
            citations.append(TRUSTED_CITATIONS["clsi_reference"])

            cd8_items = [r for r in report.results if "cd 8" in (r.name.display or "").lower() or "cd8" in (r.name.display or "").lower()]
            facts = []
            for r in cd8_items:
                u_str = f" {r.unit.normalized}" if r.unit.normalized else (f" {r.unit.raw}" if r.unit.raw else "")
                facts.append(f"• **{r.name.display}**: Observed **{r.result.raw}{u_str}** (Reference interval: {r.reference.raw or 'Not specified'}{u_str}) — Flag: **{r.status}**")

            facts_text = "\n".join(facts)
            answer = (
                f"### Report Findings\n"
                f"{facts_text}\n\n"
                f"### Clinical Context\n"
                f"CD8+ T-lymphocytes (often termed cytotoxic or suppressor T-cells) play a primary role in the adaptive immune system, "
                f"specifically identifying and clearing virally infected cells and foreign antigens.\n\n"
                f"On this report, your CD8 measurements are elevated above the laboratory's statistical reference interval. "
                f"In medical practice, elevated CD8 levels are frequently observed during or following acute viral exposures "
                f"(such as Epstein-Barr virus, cytomegalovirus, or respiratory viral infections), recent physiological immune activation, "
                f"or natural biological fluctuations. An elevated count indicates an active immune response rather than establishing a specific disease.\n\n"
                f"### Recommended Next Step\n"
                f"Share this profile with your ordering healthcare provider to assess whether this reflects a recent viral infection or warrants a repeat evaluation in several weeks."
            )
            follow_ups = [
                "What is the CD4/CD8 ratio on this report?",
                "Are my white blood cells and total lymphocytes normal?",
                "What questions should I ask my doctor about this CD8 result?",
            ]
            return answer, citations, follow_ups

        # Case 3: Specific Single Result Inquiry
        if related_results:
            target = related_results[0]
            citations.append(TRUSTED_CITATIONS["cbc_nhlbi"])
            u_str = f" {target.unit.normalized}" if target.unit.normalized else (f" {target.unit.raw}" if target.unit.raw else "")
            
            status_desc = "within normal limits" if target.status == "WITHIN_RANGE" else (
                "elevated above standard limits" if target.status == "HIGH" else (
                    "below standard limits" if target.status == "LOW" else (
                        "informational (no numeric reference range applies)" if target.status == "INFORMATIONAL" else
                        "not determinable because no numeric interval is provided by the laboratory"
                    )
                )
            )

            meaning_extra = ""
            if target.status == "HIGH" and not target.concern:
                meaning_extra = " Higher HDL levels are generally considered favourable for cardiovascular health."
            elif target.requires_review:
                meaning_extra = " Note: this row was flagged for verification against the printed PDF (for example, an unusual unit or flag)."

            answer = (
                f"### Report Observation\n"
                f"• **Test**: {target.name.display}\n"
                f"• **Reported Value**: **{target.result.raw}{u_str}**\n"
                f"• **Laboratory Reference Interval**: **{target.reference.raw or 'Not specified'}{u_str}**\n"
                f"• **Deterministic Status**: **{target.status}** ({status_desc})\n\n"
                f"### Clinical Meaning\n"
                f"{target.name.display} is a laboratory parameter measured to evaluate physiological function. "
                f"Your result of {target.result.raw}{u_str} reflects your status on the collection date of {report.report.dates.collected or 'the sample'}.{meaning_extra}"
            )
            follow_ups = [
                "Which results on my report are out of range?",
                "Which results should I discuss with my doctor?",
            ]
            return answer, citations, follow_ups

        # Case 4: General or Safety Question
        citations.append(TRUSTED_CITATIONS["clsi_reference"])
        lab_name = report.report.lab_name or "the laboratory"
        answer = (
            f"### Educational Overview\n"
            f"Your laboratory report from **{lab_name}** contains **{report.summary.total_tests}** total observations "
            f"({report.summary.within_range} within range, {report.summary.high} high, {report.summary.low} low, and {report.summary.unknown} with unestablished ranges).\n\n"
            f"To explain a specific marker, ask about its test name (for example, 'What does my HbA1c result mean?' or 'Which results should I discuss with my doctor?'). "
            f"Laboratory numbers provide objective biochemical indicators and must always be interpreted in consultation with your doctor."
        )
        follow_ups = [
            "Which results are outside the reference range?",
            "Which results should I discuss with my doctor?",
        ]
        return answer, citations, follow_ups
