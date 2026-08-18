import os
import json
import logging
from dotenv import load_dotenv
from openai import AsyncOpenAI, OpenAIError

load_dotenv()

def get_openai_client() -> tuple:
    """Dynamically loads OPENAI_API_KEY from environment or .env and initializes AsyncOpenAI."""
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        return None, "Missing OPENAI_API_KEY in environment or .env file."
    try:
        client = AsyncOpenAI(api_key=api_key)
        return client, None
    except Exception as e:
        return None, f"Failed to initialize OpenAI client: {str(e)}"

def generate_fallback_structured_insights(profile: dict) -> dict:
    """Generates natural language business summary, key insights, and recommendations directly from statistical profile."""
    total_rows = profile.get("total_rows", 0)
    total_cols = profile.get("total_columns", 0)
    quality_score = profile.get("quality_score", 100)
    duplicates = profile.get("duplicates", 0)
    columns = profile.get("columns", [])
    data_summary = profile.get("data_summary")

    # 1. Summary
    if data_summary:
        summary = data_summary
    else:
        summary = f"Analyzed {total_rows:,} records across {total_cols} attributes with an overall data quality index of {quality_score}%."

    key_insights = []
    recommendations = []

    # 2. Quality & Health Insight
    if quality_score >= 90:
        key_insights.append(
            f"Data cleanliness is strong with an overall quality index of {quality_score}% across {total_rows:,} records and {duplicates} duplicate entries."
        )
    else:
        key_insights.append(
            f"Dataset quality index is rated at {quality_score}%. Detected {duplicates} duplicate records and missing data requiring cleaning prior to modeling."
        )

    # 3. Primary Numeric Column Insights
    num_cols = [c for c in columns if c.get("general_type") == "numeric" and c.get("mean") is not None]
    if num_cols:
        top_num = max(num_cols, key=lambda x: abs(x.get("sum") or x.get("mean") or 0))
        name = top_num.get("name", "metric")
        mean_val = top_num.get("mean", 0.0)
        max_val = top_num.get("max", 0.0)
        min_val = top_num.get("min", 0.0)
        total_sum = top_num.get("sum")
        outliers = top_num.get("outliers", 0)

        is_currency = any(k in name.lower() for k in ["revenue", "sales", "profit", "cost", "price", "amount"])
        fmt = lambda v: f"${v:,.2f}" if is_currency else f"{v:,.2f}"

        sum_str = f" totals {fmt(total_sum)} with an average of {fmt(mean_val)}" if total_sum is not None else f" averages {fmt(mean_val)}"
        key_insights.append(
            f"Metric '{name}'{sum_str} per record (range: {fmt(min_val)} to {fmt(max_val)}). Identified {outliers} statistical outliers."
        )
        if outliers > 0:
            recommendations.append(
                f"Review the {outliers} statistical outliers in '{name}' to prevent skewed performance averages and ensure reporting accuracy."
            )
        else:
            recommendations.append(
                f"Capitalize on the consistent distribution of '{name}' to establish baseline growth benchmark targets."
            )

    # 4. Categorical Distribution & Contribution Insights
    cat_cols = [c for c in columns if c.get("general_type") == "categorical"]
    if cat_cols:
        top_cat_info = None
        for c in cat_cols:
            if c.get("top_numeric_category"):
                top_cat_info = c
                break
        if not top_cat_info:
            top_cat_info = cat_cols[0]

        col_name = top_cat_info.get("name")
        if top_cat_info.get("top_numeric_category"):
            cat_name = top_cat_info.get("top_numeric_category")
            num_sum = top_cat_info.get("top_numeric_sum", 0)
            share_pct = top_cat_info.get("top_numeric_share_pct", 0)
            metric_name = top_cat_info.get("top_numeric_metric_name", "metric")
            is_currency = any(k in metric_name.lower() for k in ["revenue", "sales", "profit", "cost", "price", "amount"])
            fmt = lambda v: f"${v:,.2f}" if is_currency else f"{v:,.2f}"

            key_insights.append(
                f"The '{cat_name}' segment in '{col_name}' generated {fmt(num_sum)} in total {metric_name} ({share_pct}% dataset contribution)."
            )
            recommendations.append(
                f"Focus sales and marketing expansion on the high-performing '{cat_name}' segment in '{col_name}' while optimizing lower-tier segments."
            )
        elif top_cat_info.get("top_category"):
            cat_name = top_cat_info.get("top_category")
            count_val = top_cat_info.get("top_category_count", 0)
            share_pct = top_cat_info.get("top_category_share_pct", 0)

            key_insights.append(
                f"The dominant category in '{col_name}' is '{cat_name}' with {count_val:,} records ({share_pct}% volume share)."
            )
            recommendations.append(
                f"Optimize inventory and channel allocations for the dominant '{cat_name}' category in '{col_name}'."
            )

    # 5. Trend / Growth Insights
    kpi_stats = profile.get("kpi_stats", [])
    if kpi_stats and isinstance(kpi_stats, list):
        top_kpi = kpi_stats[0]
        delta = top_kpi.get("delta_pct", 0.0)
        col_name = top_kpi.get("col", "primary metric")
        direction = "expansion" if delta >= 0 else "decline"
        key_insights.append(
            f"Period-over-period trend analysis indicates a {abs(delta)}% {direction} in '{col_name}'."
        )

    # Ensure defaults
    if len(key_insights) < 3:
        key_insights.append(f"Full statistical analysis computed across {total_rows:,} records and {total_cols} schema attributes.")
    if len(recommendations) < 2:
        recommendations.append("Establish automated periodic data quality validation to maintain high index scores.")

    return {
        "summary": summary,
        "key_insights": key_insights[:4],
        "recommendations": recommendations[:3]
    }

def generate_fallback_insights(profile: dict) -> list:
    """Returns flat array of insights for legacy callers."""
    res = generate_fallback_structured_insights(profile)
    return res["key_insights"]

def generate_fallback_chat_reply(profile: dict, message: str) -> str:
    """Provides analytical answers from dataset profile statistics when AI service is offline."""
    msg = message.lower()
    total_rows = profile.get("total_rows", 0)
    total_cols = profile.get("total_columns", 0)
    quality_score = profile.get("quality_score", 100)
    columns = profile.get("columns", [])

    if "summary" in msg or "overview" in msg or "about" in msg:
        if profile.get("data_summary"):
            return profile["data_summary"]
        return f"This dataset contains {total_rows:,} records across {total_cols} attributes with a quality index of {quality_score}%."

    if "column" in msg or "schema" in msg or "field" in msg:
        col_names = [c.get("name") for c in columns if c.get("name")]
        return f"The dataset features {total_cols} columns: {', '.join(col_names)}."

    if "highest" in msg or "top" in msg or "best" in msg or "most" in msg or "profitable" in msg:
        for col in columns:
            if col.get("top_numeric_category"):
                name = col.get("name")
                cat = col.get("top_numeric_category")
                val = col.get("top_numeric_sum", 0)
                pct = col.get("top_numeric_share_pct", 0)
                metric = col.get("top_numeric_metric_name", "metric")
                is_curr = any(k in metric.lower() for k in ["revenue", "sales", "profit", "cost", "price", "amount"])
                fmt = f"${val:,.2f}" if is_curr else f"{val:,.2f}"
                return f"The highest performing segment in '{name}' is '{cat}', generating {fmt} in total {metric} ({pct}% share of total)."

        cat_cols = [c for c in columns if c.get("general_type") == "categorical" and c.get("top_category")]
        if cat_cols:
            top = cat_cols[0]
            return f"The largest volume segment in '{top.get('name')}' is '{top.get('top_category')}' with {top.get('top_category_count'):,} records ({top.get('top_category_share_pct')}% share)."

        num_cols = [c for c in columns if c.get("general_type") == "numeric"]
        if num_cols:
            top_num = max(num_cols, key=lambda x: x.get("max") or 0)
            return f"The peak value for '{top_num.get('name')}' is {top_num.get('max'):,.2f} with an average of {top_num.get('mean'):,.2f}."

    if "trend" in msg or "growth" in msg or "monthly" in msg or "change" in msg:
        kpi_stats = profile.get("kpi_stats", [])
        if kpi_stats and isinstance(kpi_stats, list):
            k = kpi_stats[0]
            col = k.get("col", "metric")
            delta = k.get("delta_pct", 0)
            dir_str = "increased" if delta >= 0 else "decreased"
            return f"Timeline analysis shows '{col}' {dir_str} by {abs(delta)}% between the earlier and recent periods."

    if "quality" in msg or "missing" in msg or "null" in msg or "duplicate" in msg:
        dups = profile.get("duplicates", 0)
        return f"Data quality score is {quality_score}%. Found {dups} duplicate records across {total_rows:,} total rows."

    num_cols = [c for c in columns if c.get("general_type") == "numeric" and c.get("mean") is not None]
    if num_cols:
        summaries = [f"{c.get('name')} (total: {c.get('sum'):,.2f}, avg: {c.get('mean'):,.2f})" for c in num_cols[:3]]
        if summaries:
            return f"Calculated key metrics: {'; '.join(summaries)} across {total_rows:,} records."

    return f"Dataset statistical profile: {total_rows:,} records, {total_cols} columns, quality index: {quality_score}%."

async def generate_business_insights(profile: dict) -> list:
    """Generates key insights using OpenAI or statistical fallback."""
    res = await generate_structured_analysis(profile)
    return res.get("key_insights", generate_fallback_insights(profile))

async def generate_structured_analysis(profile: dict) -> dict:
    """Generates structured analysis (summary, key_insights, recommendations) using OpenAI with automatic fallback."""
    fallback = generate_fallback_structured_insights(profile)
    client, err_msg = get_openai_client()
    if not client:
        logging.info(f"Using statistical analysis engine fallback ({err_msg})")
        return fallback

    safe_profile = {
        "rows": profile.get("total_rows"),
        "columns_count": profile.get("total_columns"),
        "quality_score": profile.get("quality_score"),
        "duplicates": profile.get("duplicates"),
        "metrics_summary": [
            {
                "name": c.get("name"),
                "type": c.get("general_type"),
                "mean": c.get("mean"),
                "max": c.get("max"),
                "min": c.get("min"),
                "sum": c.get("sum"),
                "outliers": c.get("outliers"),
                "top_category": c.get("top_category"),
                "top_category_share_pct": c.get("top_category_share_pct"),
                "top_numeric_category": c.get("top_numeric_category"),
                "top_numeric_sum": c.get("top_numeric_sum"),
                "top_numeric_share_pct": c.get("top_numeric_share_pct"),
            }
            for c in profile.get("columns", [])
        ],
        "kpi_trends": profile.get("kpi_stats", [])
    }

    prompt = f"""
    You are an expert Data Analyst AI. I have analyzed a dataset and computed this exact statistical profile:
    {json.dumps(safe_profile)}

    Generate a structured business analysis. 
    CRITICAL RULES:
    1. Every insight, summary, and recommendation MUST explicitly reference real numbers, percentage shares, metric names, and segment names from the statistical profile above.
    2. DO NOT make generic or speculative statements without numbers.
    3. Return EXACTLY a JSON object matching this schema:
    {{
      "summary": "1-2 sentence data-driven summary with exact numbers and metric names",
      "key_insights": [
        "Insight 1 with exact numbers and metric names",
        "Insight 2 with exact numbers and category shares",
        "Insight 3 with exact trend or outlier stats"
      ],
      "recommendations": [
        "Actionable business recommendation 1 based on stats",
        "Actionable business recommendation 2 based on stats"
      ]
    }}
    """

    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a precise data analyst AI. Output JSON containing summary, key_insights, and recommendations referencing exact calculated numbers."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )

        content = response.choices[0].message.content
        if content:
            data = json.loads(content)
            if "key_insights" in data and isinstance(data["key_insights"], list) and len(data["key_insights"]) > 0:
                return {
                    "summary": data.get("summary", fallback["summary"]),
                    "key_insights": data["key_insights"],
                    "recommendations": data.get("recommendations", fallback["recommendations"])
                }
        return fallback
    except OpenAIError as e:
        logging.warning(f"OpenAI API error ({e.code if hasattr(e, 'code') else type(e).__name__}): Falling back to statistical engine.")
        return fallback
    except Exception as e:
        logging.warning(f"OpenAI completion error ({type(e).__name__}): Falling back to statistical engine.")
        return fallback

async def chat_with_data(profile: dict, message: str) -> str:
    """Answers natural language questions about dataset profile using OpenAI or statistical fallback."""
    client, err_msg = get_openai_client()
    if not client:
        return generate_fallback_chat_reply(profile, message)

    safe_profile = {
        "rows": profile.get("total_rows"),
        "columns_count": profile.get("total_columns"),
        "quality_score": profile.get("quality_score"),
        "metrics_summary": [
            {
                "name": c.get("name"),
                "type": c.get("general_type"),
                "mean": c.get("mean"),
                "max": c.get("max"),
                "min": c.get("min"),
                "sum": c.get("sum"),
                "top_category": c.get("top_category"),
                "top_category_share_pct": c.get("top_category_share_pct"),
                "top_numeric_category": c.get("top_numeric_category"),
                "top_numeric_sum": c.get("top_numeric_sum"),
                "top_numeric_share_pct": c.get("top_numeric_share_pct"),
            }
            for c in profile.get("columns", [])
        ],
        "kpi_trends": profile.get("kpi_stats", [])
    }

    prompt = f"""
    You are an intelligent data assistant. The user uploaded a dataset with this statistical profile:
    {json.dumps(safe_profile)}

    The user asks: "{message}"

    Answer concisely using the exact calculated metrics and figures provided above. Do not invent numbers.
    """

    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}]
        )
        content = response.choices[0].message.content
        if content:
            return content
        return generate_fallback_chat_reply(profile, message)
    except Exception:
        return generate_fallback_chat_reply(profile, message)