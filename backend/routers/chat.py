from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.ai_engine import chat_with_data
from services.data_engine import profile_dataframe, filter_dataframe, get_session_dataframe

router = APIRouter()

class ChatRequest(BaseModel):
    session_id: str
    message: str
    category: Optional[str] = "ALL"
    date_range: Optional[str] = "All Time"
    search_query: Optional[str] = ""

@router.post("/chat")
async def chat_with_data_route(request: ChatRequest):
    df = get_session_dataframe(request.session_id)

    filtered_df = filter_dataframe(
        df,
        category=request.category or "ALL",
        date_range=request.date_range or "All Time",
        search_query=request.search_query or ""
    )

    profile = profile_dataframe(filtered_df)
    reply = await chat_with_data(profile, request.message)
    return {"reply": reply}


