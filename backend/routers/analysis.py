from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.ai_engine import generate_structured_analysis
from services.data_engine import profile_dataframe, filter_dataframe, get_raw_data, get_session_dataframe

router = APIRouter()

class InsightRequest(BaseModel):
    session_id: str
    category: Optional[str] = "ALL"
    date_range: Optional[str] = "All Time"
    search_query: Optional[str] = ""

class FilterRequest(BaseModel):
    session_id: str
    category: Optional[str] = "ALL"
    date_range: Optional[str] = "All Time"
    search_query: Optional[str] = ""

@router.post("/insights")
async def get_insights(request: InsightRequest):
    df = get_session_dataframe(request.session_id)

    filtered_df = filter_dataframe(
        df,
        category=request.category or "ALL",
        date_range=request.date_range or "All Time",
        search_query=request.search_query or ""
    )

    profile = profile_dataframe(filtered_df)
    analysis_res = await generate_structured_analysis(profile)

    return {
        "insights": analysis_res.get("key_insights", []),
        "summary": analysis_res.get("summary", ""),
        "key_insights": analysis_res.get("key_insights", []),
        "recommendations": analysis_res.get("recommendations", [])
    }

@router.post("/filter")
async def apply_filter(request: FilterRequest):
    df = get_session_dataframe(request.session_id)

    filtered_df = filter_dataframe(
        df,
        category=request.category or "ALL",
        date_range=request.date_range or "All Time",
        search_query=request.search_query or ""
    )

    profile = profile_dataframe(filtered_df)
    return {
        "session_id": request.session_id,
        "profile": profile
    }

@router.get("/raw-data/{session_id}")
async def get_data_table(
    session_id: str,
    page: int = 1,
    page_size: int = 50,
    sort_col: Optional[str] = None,
    sort_dir: str = "asc",
):
    result = get_raw_data(session_id, page, page_size, sort_col, sort_dir)
    return result


