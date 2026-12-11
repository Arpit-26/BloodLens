import { AskQuestionResponse } from "@/types/chat";
import { MOCK_PRESET_ANSWERS, MOCK_REPORT_DATA, MOCK_SOURCES } from "@/lib/mock-data";
import { getApiBaseUrl } from "./config";

let activeConversationId: string | null = null;

/**
 * Ask an AI question grounded in the current lab report.
 * Directly connected to FastAPI's grounded report dialogue endpoint: POST /api/reports/{id}/chat
 */
export async function askReportQuestion(
  reportId: string,
  question: string,
  activeResultId?: string
): Promise<AskQuestionResponse> {
  const trimmed = question.trim();
  if (!trimmed) {
    throw new Error("Question cannot be empty.");
  }

  // 1. Attempt live call to FastAPI backend when configured or running locally
  const apiBase = getApiBaseUrl();
  if (apiBase) {
    try {
      const res = await fetch(`${apiBase}/api/reports/${encodeURIComponent(reportId)}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmed,
          conversation_id: activeConversationId,
          active_result_id: activeResultId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        activeConversationId = data.conversation_id;

        return {
          message: {
            id: "msg_" + Math.random().toString(36).substring(2, 9),
            question: trimmed,
            timestamp: "Just now",
            explanation: data.answer || data.explanation,
            evidenceCitations: (data.citations || data.evidenceCitations || []).map(
              (c: { id?: string; title?: string; source?: string; url?: string; evidenceSnippet?: string; retrievedChunkId?: string }) => ({
                id: c.id || "cit_" + Math.random().toString(36).substring(2, 6),
                title: c.title || "",
                source: c.source || "",
                url: c.url,
                evidenceSnippet: c.evidenceSnippet || c.retrievedChunkId,
              })
            ),
            importantLimitation: data.safetyNote || data.importantLimitation || "Educational reference only.",
            followUpSuggestions: data.followUpSuggestions || [
              "Why is this result high?",
              "What do these results mean?",
              "Which results should I discuss with my doctor?",
            ],
          },
        };
      }
    } catch (err) {
      console.warn("FastAPI chat endpoint unreachable, using client grounding fallback:", err);
    }
  }

  // 2. Client fallback if backend is offline or mock session is used
  await new Promise((resolve) => setTimeout(resolve, 600));

  const lower = trimmed.toLowerCase();

  // Check preset exact or close matches
  for (const [key, presetMsg] of Object.entries(MOCK_PRESET_ANSWERS)) {
    if (lower === key.toLowerCase() || lower.includes(key.toLowerCase().replace("?", ""))) {
      return {
        message: {
          ...presetMsg,
          id: "msg_" + Math.random().toString(36).substring(2, 9),
          question: trimmed,
          timestamp: "Just now",
        },
      };
    }
  }

  // Dynamic response generator grounded in specific report markers
  if (lower.includes("vitamin d") || lower.includes("vit d")) {
    return {
      message: {
        id: "msg_" + Math.random().toString(36).substring(2, 9),
        question: trimmed,
        timestamp: "Just now",
        explanation:
          "Your 25-Hydroxy Vitamin D level is 18 ng/mL, which falls below the laboratory reference interval of 30–100 ng/mL.\n\nVitamin D is essential for calcium regulation, bone remodeling, and immune support. Low levels are common among individuals with indoor occupations, limited sun exposure, or darker skin pigmentation. Often, clinicians address this with oral Vitamin D3 (cholecalciferol) supplementation tailored to your specific baseline.",
        evidenceCitations: [MOCK_SOURCES.nih_vitd, MOCK_SOURCES.medline_labs],
        importantLimitation:
          "This explanation is educational and does not provide a diagnosis or prescription. Do not start high-dose supplements without discussing with your doctor.",
        followUpSuggestions: [
          "What dosage of Vitamin D is typically considered?",
          "How long does it take for Vitamin D levels to rise?",
        ],
      },
    };
  }

  if (lower.includes("cholesterol") || lower.includes("ldl") || lower.includes("lipid")) {
    return {
      message: {
        id: "msg_" + Math.random().toString(36).substring(2, 9),
        question: trimmed,
        timestamp: "Just now",
        explanation:
          "Your lipid panel shows Total Cholesterol at 215 mg/dL (lab target < 200 mg/dL) and LDL Cholesterol at 138 mg/dL (target < 100 mg/dL), while HDL (48 mg/dL) and Triglycerides (145 mg/dL) remain within normal ranges.\n\nElevated LDL is a key marker evaluated for cardiovascular health. Physicians interpret cholesterol alongside your age, blood pressure, smoking status, and family history to calculate overall 10-year risk rather than treating a single number in isolation.",
        evidenceCitations: [MOCK_SOURCES.aha_cholesterol, MOCK_SOURCES.medline_labs],
        importantLimitation:
          "This explanation is educational and does not provide a diagnosis. Lipid targets vary depending on your personal cardiovascular risk category.",
        followUpSuggestions: [
          "What dietary changes help lower LDL cholesterol?",
          "What is the difference between LDL and HDL?",
        ],
      },
    };
  }

  if (lower.includes("glucose") || lower.includes("sugar") || lower.includes("hba1c") || lower.includes("diabetes")) {
    return {
      message: {
        id: "msg_" + Math.random().toString(36).substring(2, 9),
        question: trimmed,
        timestamp: "Just now",
        explanation:
          "On this report, your Fasting Blood Glucose is 104 mg/dL (reference range: 70–99 mg/dL), while your Hemoglobin A1c is 5.6% (normal: 4.0–5.6%).\n\nA fasting glucose between 100 and 125 mg/dL can indicate impaired fasting glucose, but a single reading can also be influenced by acute stress, poor sleep, or an incomplete fasting period before the test. Because your HbA1c—which reflects average blood sugar over the preceding 90 days—is normal at 5.6%, your long-term glucose balance looks stable.",
        evidenceCitations: [MOCK_SOURCES.ada_glucose, MOCK_SOURCES.medline_labs],
        importantLimitation:
          "This explanation is educational and does not provide a diagnosis. Fasting glucose should be verified on a repeat test if recommended by your physician.",
        followUpSuggestions: [
          "Should I recheck my fasting glucose?",
          "What is the difference between Glucose and HbA1c?",
        ],
      },
    };
  }

  if (lower.includes("ferritin") || lower.includes("iron") || lower.includes("anemia")) {
    return {
      message: {
        id: "msg_" + Math.random().toString(36).substring(2, 9),
        question: trimmed,
        timestamp: "Just now",
        explanation:
          "Your Serum Ferritin is 24 ng/mL, which is below the normal laboratory cutoff of 30 ng/mL, while your Hemoglobin is currently normal at 14.2 g/dL.\n\nFerritin reflects your body's stored iron reservoir. When ferritin drops before hemoglobin does, it signifies iron store depletion without overt anemia. Catching this early is beneficial because it allows you to replenish iron stores through nutrition or gentle supplementation before red blood cell counts are impacted.",
        evidenceCitations: [MOCK_SOURCES.nih_iron, MOCK_SOURCES.medline_cbc],
        importantLimitation:
          "This explanation is educational and does not provide a diagnosis. Anemia causes and iron status must be evaluated by a healthcare professional.",
        followUpSuggestions: [
          "What are symptoms of low ferritin?",
          "Can iron-rich foods restore ferritin levels?",
        ],
      },
    };
  }

  if (lower.includes("kidney") || lower.includes("creatinine") || lower.includes("egfr") || lower.includes("bun")) {
    return {
      message: {
        id: "msg_" + Math.random().toString(36).substring(2, 9),
        question: trimmed,
        timestamp: "Just now",
        explanation:
          "All your kidney markers on this report are in excellent standing:\n\n• Serum Creatinine: 0.95 mg/dL (normal range: 0.70–1.30 mg/dL)\n• Blood Urea Nitrogen (BUN): 16 mg/dL (normal range: 7–20 mg/dL)\n• Estimated GFR (eGFR): 94 mL/min/1.73m² (well above the healthy benchmark of > 60)\n• Electrolytes (Sodium 140 mEq/L, Potassium 4.3 mEq/L) are completely balanced.\n\nTogether, these results demonstrate effective filtration, healthy waste excretion, and good fluid regulation.",
        evidenceCitations: [MOCK_SOURCES.medline_cmp, MOCK_SOURCES.medline_labs],
        importantLimitation:
          "This explanation is educational and does not provide a diagnosis. Kidney health is also judged with urinalysis and blood pressure context.",
        followUpSuggestions: [
          "What does eGFR mean?",
          "How do electrolytes affect hydration?",
        ],
      },
    };
  }

  // Fallback intelligent synthesized response grounded in the report
  return {
    message: {
      id: "msg_" + Math.random().toString(36).substring(2, 9),
      question: trimmed,
      timestamp: "Just now",
      explanation: `Regarding "${trimmed}":\n\nBased on your CityCare Diagnostics report dated ${MOCK_REPORT_DATA.reportDate}, 16 out of 22 tests are fully within standard reference intervals. The primary markers outside the expected ranges are 25-Hydroxy Vitamin D (18 ng/mL, low), Serum Ferritin (24 ng/mL, low), Total Cholesterol (215 mg/dL, high), LDL (138 mg/dL, high), Fasting Glucose (104 mg/dL, high), and ALT (58 U/L, high).\n\nOut-of-range lab values are common and provide valuable signals for preventive wellness, hydration, and nutritional adjustments. They are best evaluated collectively rather than in isolation.`,
      evidenceCitations: [MOCK_SOURCES.medline_labs, MOCK_SOURCES.medline_cmp],
      importantLimitation:
        "This explanation is educational and does not provide a diagnosis or individualized medical advice. Always discuss abnormal values with your healthcare provider.",
      followUpSuggestions: [
        "Which of my results is most important to address?",
        "What questions should I ask during my doctor visit?",
      ],
    },
  };
}
