from fastapi import APIRouter, status

from .schemas import PriorityQueueResponse, RAGQueryRequest, RAGQueryResponse
from .services import ask_manager_rag, get_priority_inspection_queue

router = APIRouter(prefix="/api/ai", tags=["AI Module"])


@router.post(
    "/manager-rag",
    response_model=RAGQueryResponse,
    status_code=status.HTTP_200_OK,
    summary="RAG-based AI Assistant for Safety Managers grounded in live system database",
)
def manager_rag(payload: RAGQueryRequest):
    return ask_manager_rag(payload.question)


@router.get(
    "/priority-queue",
    response_model=PriorityQueueResponse,
    status_code=status.HTTP_200_OK,
    summary="Priority Inspection Queue with Critical Risk Scores and AI Explainability Points",
)
def priority_queue():
    return get_priority_inspection_queue()
