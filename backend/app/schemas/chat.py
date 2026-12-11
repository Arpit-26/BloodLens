from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.schemas.report import LabResult


class CitationItem(BaseModel):
    id: str = Field(..., description="Unique citation identifier")
    title: str = Field(..., description="Title of the clinical literature or database entry")
    source: str = Field(..., description="Authoring body or publication (e.g. MedlinePlus, NIH, CDC)")
    url: Optional[str] = Field(None, description="Direct URL to clinical guideline or reference article")
    retrievedChunkId: Optional[str] = Field(None, description="Internal chunk identifier if from vector store")
    evidenceSnippet: Optional[str] = Field(None, description="Short relevant clinical evidence snippet")


class ChatRequest(BaseModel):
    question: str = Field(..., description="Patient or clinician query about the laboratory report")
    conversation_id: Optional[str] = Field(None, description="Existing conversation session ID, if continuing")
    active_result_id: Optional[str] = Field(None, description="Optional focused biomarker ID")


class ChatResponse(BaseModel):
    conversation_id: str = Field(..., description="Session identifier for multi-turn dialogue")
    answer: str = Field(..., description="Report-grounded, educational clinical explanation")
    explanation: str = Field(..., description="UI compatibility alias for answer")
    citations: List[CitationItem] = Field(default_factory=list, description="Peer-reviewed evidence sources")
    evidenceCitations: List[CitationItem] = Field(default_factory=list, description="UI compatibility alias for citations")
    relatedResults: List[LabResult] = Field(default_factory=list, description="Specific report observations referenced")
    safetyNote: str = Field(..., description="Mandatory clinical educational disclaimer")
    safety_note: Optional[str] = Field(None, description="Snake-case alias for safetyNote")
    importantLimitation: str = Field(..., description="UI compatibility alias for safety note")
    important_limitation: Optional[str] = Field(None, description="Snake-case alias for importantLimitation")
    confidence: float = Field(0.95, description="Grounding confidence score")
    followUpSuggestions: List[str] = Field(default_factory=list, description="Suggested relevant follow-up questions")
