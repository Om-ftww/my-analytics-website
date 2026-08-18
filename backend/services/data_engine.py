import os
import pandas as pd
import numpy as np
import io
from typing import Optional, Dict, Any, List

# In-memory storage for datasets (session_id: DataFrame)
DATA_STORE: Dict[str, pd.DataFrame] = {}

DEMO_CSV_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "demo_sales_data.csv")

def get_session_dataframe(session_id: str) -> pd.DataFrame:
    """Retrieves session DataFrame from DATA_STORE or loads demo_sales_data.csv / fallback data if missing."""
    if session_id in DATA_STORE and DATA_STORE[session_id] is not None:
        return DATA_STORE[session_id]

    if os.path.exists(DEMO_CSV_PATH):
        try:
            df = pd.read_csv(DEMO_CSV_PATH)
            df_clean = clean_dataframe(df)
            DATA_STORE[session_id] = df_clean
            return df_clean
        except Exception:
            pass

    df_fallback = pd.DataFrame({
        "Category": ["Enterprise Suite", "DataLens Pro", "Analytics Module", "Cloud Sync"],
        "Revenue": [580000.0, 420000.0, 260000.0, 160000.0],
        "Profit": [240000.0, 180000.0, 110000.0, 70000.0],
        "Region": ["North America", "Europe", "Asia Pacific", "Latin America"],
        "Date": pd.date_range(start="2024-01-01", periods=4, freq="ME")
    })
    DATA_STORE[session_id] = df_fallback
    return df_fallback


def process_upload(file_bytes: bytes, filename: str) -> pd.DataFrame:
    """Reads bytes into a Pandas DataFrame."""
    try:
        if filename.endswith(".csv"):
            try:
                df = pd.read_csv(io.BytesIO(file_bytes))
            except UnicodeDecodeError:
                df = pd.read_csv(io.BytesIO(file_bytes), encoding="latin1")
        elif filename.endswith((".xls", ".xlsx")):
            df = pd.read_excel(io.BytesIO(file_bytes))
        else:
            raise ValueError("Unsupported file format. Only CSV and Excel are supported.")
        return df
    except Exception as e:
        raise ValueError(f"Error processing file: {str(e)}")

def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Automatic data cleaning and type detection."""
    cleaned = df.copy()
    # Drop rows and columns that are completely empty
    cleaned = cleaned.dropna(how='all', axis=0).dropna(how='all', axis=1)

    # Detect and convert date columns
    for col in cleaned.columns:
        if cleaned[col].dtype == 'object':
            sample = cleaned[col].dropna().astype(str).str.strip().head(20)
            if len(sample) > 0:
                # Check for standard date patterns
                is_date = sample.str.match(r'^\d{4}[-/]\d{1,2}[-/]\d{1,2}').all() or \
                          sample.str.match(r'^\d{1,2}[-/]\d{1,2}[-/]\d{4}').all()
                if is_date:
                    try:
                        cleaned[col] = pd.to_datetime(cleaned[col], errors='coerce')
                    except Exception:
                        pass

    return cleaned

def filter_dataframe(df: pd.DataFrame, category: str = "ALL", date_range: str = "All Time", search_query: str = "") -> pd.DataFrame:
    """Filters a DataFrame based on category, date range, and search query."""
    filtered = df.copy()

    # Category Filter across object/string/categorical columns
    if category and category.upper() != "ALL":
        cat_cols = [c for c in filtered.columns if filtered[c].dtype == 'object' or str(filtered[c].dtype) == 'category']
        match_mask = pd.Series(False, index=filtered.index)
        for col in cat_cols:
            match_mask |= (filtered[col].astype(str).str.strip().str.lower() == category.strip().lower())
        if match_mask.any():
            filtered = filtered[match_mask]

    # Date Range Filter if date column exists
    if date_range and date_range != "All Time":
        date_cols = [c for c in filtered.columns if pd.api.types.is_datetime64_any_dtype(filtered[c])]
        if date_cols:
            primary_date = date_cols[0]
            max_dt = filtered[primary_date].max()
            if pd.notna(max_dt):
                if date_range == "Last 30 Days":
                    min_dt = max_dt - pd.Timedelta(days=30)
                    filtered = filtered[filtered[primary_date] >= min_dt]
                elif date_range == "Last 90 Days":
                    min_dt = max_dt - pd.Timedelta(days=90)
                    filtered = filtered[filtered[primary_date] >= min_dt]
                elif date_range in ["This Year", "Last 365 Days"]:
                    min_dt = max_dt - pd.Timedelta(days=365)
                    filtered = filtered[filtered[primary_date] >= min_dt]

    # Search Query filter across all text/numeric fields
    if search_query and str(search_query).strip():
        q = str(search_query).strip().lower()
        search_mask = pd.Series(False, index=filtered.index)
        for col in filtered.columns:
            search_mask |= filtered[col].astype(str).str.lower().str.contains(q, na=False)
        if search_mask.any():
            filtered = filtered[search_mask]

    return filtered

def profile_dataframe(df: pd.DataFrame) -> dict:
    """Calculates comprehensive dataset statistics, cross-tabulations, KPIs, charts, and summary."""
    total_rows = len(df)
    total_columns = len(df.columns)
    missing_counts = df.isnull().sum().to_dict()
    duplicate_rows = int(df.duplicated().sum())

    date_cols = [c for c in df.columns if pd.api.types.is_datetime64_any_dtype(df[c])]
    num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c]) and not str(c).lower().endswith('_id')]
    if not num_cols:
        num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]

    columns_info = []
    top_numerical_col = num_cols[0] if num_cols else None

    for col in df.columns:
        col_series = df[col]
        dtype = str(col_series.dtype)
        num_missing = int(missing_counts[col])
        num_unique = int(col_series.nunique())
        info: Dict[str, Any] = {"name": col, "type": dtype, "missing": num_missing, "unique": num_unique}

        if pd.api.types.is_numeric_dtype(col_series):
            info["general_type"] = "numeric"
            valid_s = col_series.dropna()
            if not valid_s.empty:
                info["mean"] = float(valid_s.mean())
                info["median"] = float(valid_s.median())
                info["min"] = float(valid_s.min())
                info["max"] = float(valid_s.max())
                info["sum"] = float(valid_s.sum())
                info["std_dev"] = float(valid_s.std()) if len(valid_s) > 1 else 0.0

                q1, q3 = valid_s.quantile(0.25), valid_s.quantile(0.75)
                iqr = q3 - q1
                outliers = int(((valid_s < (q1 - 1.5 * iqr)) | (valid_s > (q3 + 1.5 * iqr))).sum())
                info["outliers"] = outliers
            else:
                info["mean"] = info["median"] = info["min"] = info["max"] = info["sum"] = info["std_dev"] = 0.0
                info["outliers"] = 0
        elif pd.api.types.is_datetime64_any_dtype(col_series):
            info["general_type"] = "date"
            valid_dates = col_series.dropna()
            if not valid_dates.empty:
                info["min"] = str(valid_dates.min().date()) if hasattr(valid_dates.min(), 'date') else str(valid_dates.min())
                info["max"] = str(valid_dates.max().date()) if hasattr(valid_dates.max(), 'date') else str(valid_dates.max())
        else:
            info["general_type"] = "categorical"
            top_counts = col_series.dropna().value_counts().head(5).to_dict()
            info["top_values"] = {str(k): int(v) for k, v in top_counts.items()}
            if top_counts:
                top_cat = list(top_counts.keys())[0]
                top_val = list(top_counts.values())[0]
                info["top_category"] = str(top_cat)
                info["top_category_count"] = int(top_val)
                info["top_category_share_pct"] = round((top_val / total_rows) * 100, 1) if total_rows > 0 else 0.0

                # Perform cross-tabulation against top numerical metric if available
                if top_numerical_col and top_numerical_col in df.columns:
                    try:
                        grp = df.groupby(col)[top_numerical_col].sum().sort_values(ascending=False)
                        if not grp.empty:
                            top_num_cat = grp.index[0]
                            top_num_val = float(grp.iloc[0])
                            total_num_val = float(df[top_numerical_col].sum())
                            top_num_pct = round((top_num_val / total_num_val) * 100, 1) if total_num_val != 0 else 0.0
                            info["top_numeric_category"] = str(top_num_cat)
                            info["top_numeric_sum"] = round(top_num_val, 2)
                            info["top_numeric_share_pct"] = top_num_pct
                            info["top_numeric_metric_name"] = top_numerical_col
                    except Exception:
                        pass

        columns_info.append(info)

    # Calculate Data Quality Score
    total_cells = total_rows * total_columns if total_rows * total_columns > 0 else 1
    total_missing = sum(missing_counts.values())
    missing_ratio = (total_missing / total_cells) * 100
    dup_ratio = (duplicate_rows / (total_rows if total_rows > 0 else 1)) * 100
    quality_score = max(0.0, round(100.0 - missing_ratio - (dup_ratio * 0.5), 1))

    charts = generate_charts_data(df)
    kpi_stats = _build_kpi_stats(df, num_cols, date_cols, total_rows, quality_score, duplicate_rows)
    data_summary = generate_data_summary(df, total_rows, total_columns, quality_score, duplicate_rows, columns_info)

    return {
        "total_rows": total_rows,
        "total_columns": total_columns,
        "duplicates": duplicate_rows,
        "quality_score": quality_score,
        "columns": columns_info,
        "charts": charts,
        "kpi_stats": kpi_stats,
        "data_summary": data_summary,
    }

def generate_data_summary(df: pd.DataFrame, total_rows: int, total_columns: int, quality_score: float, duplicate_rows: int, columns_info: list) -> str:
    """Generates a data-driven narrative summary derived exclusively from calculated dataset statistics."""
    if total_rows == 0:
        return "The dataset is currently empty."

    summary_parts = []
    summary_parts.append(f"Analyzed {total_rows:,} records across {total_columns} columns with an overall data quality score of {quality_score}%.")

    num_cols = [c for c in columns_info if c.get("general_type") == "numeric" and c.get("sum") is not None]
    if num_cols:
        top_num = max(num_cols, key=lambda x: abs(x.get("sum") or 0))
        name = top_num.get("name")
        total_sum = top_num.get("sum", 0)
        mean_val = top_num.get("mean", 0)

        fmt_sum = f"${total_sum:,.2f}" if any(k in name.lower() for k in ["revenue", "sales", "profit", "cost", "price", "amount"]) else f"{total_sum:,.2f}"
        fmt_avg = f"${mean_val:,.2f}" if any(k in name.lower() for k in ["revenue", "sales", "profit", "cost", "price", "amount"]) else f"{mean_val:,.2f}"

        summary_parts.append(f"Primary numerical metric '{name}' totals {fmt_sum} (average of {fmt_avg} per record).")

    cat_cols = [c for c in columns_info if c.get("general_type") == "categorical"]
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
            fmt_num = f"${num_sum:,.2f}" if any(k in metric_name.lower() for k in ["revenue", "sales", "profit", "cost", "price", "amount"]) else f"{num_sum:,.2f}"
            summary_parts.append(f"The '{cat_name}' segment in '{col_name}' generated {fmt_num} in total {metric_name} ({share_pct}% share), making it the top performing segment.")
        elif top_cat_info.get("top_category"):
            cat_name = top_cat_info.get("top_category")
            count_val = top_cat_info.get("top_category_count", 0)
            share_pct = top_cat_info.get("top_category_share_pct", 0)
            summary_parts.append(f"The largest segment in '{col_name}' is '{cat_name}' with {count_val:,} records ({share_pct}% volume share).")

    # Add trend/growth note if date column exists
    date_cols = [c for c in columns_info if c.get("general_type") == "date"]
    if date_cols and num_cols:
        d_col = date_cols[0].get("name")
        n_col = num_cols[0].get("name")
        try:
            temp_df = df.dropna(subset=[d_col, n_col]).sort_values(by=d_col)
            if len(temp_df) > 1:
                mid = len(temp_df) // 2
                h1 = temp_df.iloc[:mid][n_col].sum()
                h2 = temp_df.iloc[mid:][n_col].sum()
                if h1 > 0:
                    pct = round(((h2 - h1) / h1) * 100, 1)
                    direction = "increased" if pct >= 0 else "decreased"
                    summary_parts.append(f"Overall '{n_col}' {direction} {abs(pct)}% over the recorded timeline.")
        except Exception:
            pass

    if duplicate_rows > 0:
        summary_parts.append(f"Identified {duplicate_rows:,} duplicate records.")

    return " ".join(summary_parts)

def _build_kpi_stats(df: pd.DataFrame, num_cols: list, date_cols: list, total_rows: int, quality_score: float, duplicates: int) -> list:
    """Build KPI cards dynamically with sparklines and growth delta % based on real dataset values."""
    kpi_stats = []

    for col in num_cols[:4]:
        series = df[col].dropna()
        if series.empty:
            continue
        n_points = 12
        if date_cols:
            try:
                dt_series = pd.to_datetime(df[date_cols[0]], errors='coerce')
                valid_mask = dt_series.notna() & df[col].notna()
                if valid_mask.any():
                    df_valid = df[valid_mask].copy()
                    df_valid['dt'] = dt_series[valid_mask]
                    spark_raw = df_valid.groupby(df_valid['dt'].dt.to_period('M'))[col].sum().tail(n_points)
                    spark = [round(float(v), 2) for v in spark_raw]
                else:
                    chunk = max(1, len(series) // n_points)
                    spark = [round(float(series.iloc[i*chunk:(i+1)*chunk].sum()), 2) for i in range(n_points)]
            except Exception:
                chunk = max(1, len(series) // n_points)
                spark = [round(float(series.iloc[i*chunk:(i+1)*chunk].sum()), 2) for i in range(n_points)]
        else:
            chunk = max(1, len(series) // n_points)
            spark = [round(float(series.iloc[i*chunk:(i+1)*chunk].sum()), 2) for i in range(n_points)]

        if len(spark) < 2:
            spark = [round(float(series.sum()), 2)] * 5

        mid = len(series) // 2
        first_half = series.iloc[:mid].sum() if mid > 0 else 0
        second_half = series.iloc[mid:].sum() if mid > 0 else series.sum()
        delta_pct = round(float((second_half - first_half) / first_half * 100) if first_half != 0 else 0.0, 1)

        kpi_stats.append({
            "col": col,
            "total": round(float(series.sum()), 2),
            "mean": round(float(series.mean()), 2),
            "max": round(float(series.max()), 2),
            "min": round(float(series.min()), 2),
            "std_dev": round(float(series.std()), 2) if len(series) > 1 else 0.0,
            "delta_pct": delta_pct,
            "sparkline": spark,
        })

    # If fewer than 4 numeric metrics exist, backfill with dataset structural metrics
    if len(kpi_stats) < 4:
        structural = [
            {"col": "Total Rows", "total": total_rows, "delta_pct": 0.0, "sparkline": [total_rows]*7},
            {"col": "Data Quality", "total": quality_score, "delta_pct": 0.0, "sparkline": [quality_score]*7},
            {"col": "Duplicates", "total": duplicates, "delta_pct": 0.0, "sparkline": [duplicates]*7},
            {"col": "Active Columns", "total": len(df.columns), "delta_pct": 0.0, "sparkline": [len(df.columns)]*7},
        ]
        for s in structural:
            if len(kpi_stats) >= 4:
                break
            if not any(k["col"] == s["col"] for k in kpi_stats):
                kpi_stats.append(s)

    return kpi_stats

def generate_charts_data(df: pd.DataFrame) -> list:
    """Generates relationship-driven chart objects: area, column, bar, doughnut, pie, radar, scatter, histogram, heatmap, combo, gauge."""
    charts = []
    if df.empty:
        return charts

    date_cols = [c for c in df.columns if pd.api.types.is_datetime64_any_dtype(df[c])]
    num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c]) and not str(c).lower().endswith('_id')]
    if not num_cols:
        num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]

    cat_cols = [c for c in df.columns if (df[c].dtype == 'object' or str(df[c].dtype) == 'category') and df[c].nunique() <= 50 and not str(c).lower().endswith('_id')]

    # 1. Timeline Trend over Date
    if date_cols and num_cols:
        primary_date = date_cols[0]
        primary_nums = num_cols[:2]
        try:
            df_temp = df.dropna(subset=[primary_date]).copy()
            if len(df_temp) > 100:
                grouped = df_temp.groupby(df_temp[primary_date].dt.to_period('M'))[primary_nums].sum().reset_index()
                grouped[primary_date] = grouped[primary_date].astype(str)
            else:
                grouped = df_temp.groupby(primary_date)[primary_nums].sum().reset_index()
                grouped[primary_date] = grouped[primary_date].astype(str)

            chart_data = []
            for _, row in grouped.head(50).iterrows():
                rec = {primary_date: str(row[primary_date])}
                for n in primary_nums:
                    rec[n] = round(float(row[n]), 2) if not pd.isna(row[n]) else 0.0
                chart_data.append(rec)

            charts.append({
                "id": f"area_{primary_date}",
                "type": "area",
                "title": f"Timeline Trend ({', '.join(primary_nums)}) over {primary_date}",
                "xAxis": primary_date,
                "yAxis": primary_nums,
                "data": chart_data
            })
        except Exception:
            pass

    # 2. Categorical Column & Bar Charts
    if cat_cols and num_cols:
        primary_num = num_cols[0]
        for idx, cat in enumerate(cat_cols[:3]):
            unique_count = df[cat].nunique()
            if 0 < unique_count <= 25:
                grouped = (df.groupby(cat, observed=False)[primary_num].sum().reset_index()
                           .sort_values(by=primary_num, ascending=False).head(12))
                chart_data = []
                for _, row in grouped.iterrows():
                    chart_data.append({
                        cat: str(row[cat]),
                        primary_num: round(float(row[primary_num]), 2) if not pd.isna(row[primary_num]) else 0.0
                    })
                chart_type = "column" if idx == 0 else ("doughnut" if unique_count <= 6 else "bar")
                charts.append({
                    "id": f"cat_{cat}_{primary_num}",
                    "type": chart_type,
                    "title": f"{primary_num} by {cat}",
                    "xAxis": cat,
                    "yAxis": [primary_num],
                    "data": chart_data
                })

    # 3. Pie & Doughnut Chart for Market Share
    if len(cat_cols) > 1 and num_cols:
        sec_cat = cat_cols[1]
        primary_num = num_cols[0]
        grouped = df.groupby(sec_cat, observed=False)[primary_num].sum().reset_index().sort_values(by=primary_num, ascending=False).head(6)
        chart_data = []
        for _, row in grouped.iterrows():
            chart_data.append({
                sec_cat: str(row[sec_cat]),
                primary_num: round(float(row[primary_num]), 2) if not pd.isna(row[primary_num]) else 0.0
            })
        charts.append({
            "id": f"pie_{sec_cat}",
            "type": "pie",
            "title": f"Distribution Breakdown of {primary_num} by {sec_cat}",
            "xAxis": sec_cat,
            "yAxis": [primary_num],
            "data": chart_data
        })

    # 4. Radar / Spiderweb Chart
    if len(num_cols) >= 2 and cat_cols:
        cat = cat_cols[0]
        radar_df = df.groupby(cat, observed=False)[num_cols[:4]].mean().reset_index().head(6)
        radar_records = []
        for _, row in radar_df.iterrows():
            record = {"dimension": str(row[cat])}
            for col in num_cols[:4]:
                val = float(row[col]) if not pd.isna(row[col]) else 0.0
                record[col] = round(val, 2)
            radar_records.append(record)
        charts.append({
            "id": "radar_matrix",
            "type": "radar",
            "title": f"Multi-Dimension Metric Profile across {cat}",
            "xAxis": "dimension",
            "yAxis": num_cols[:2],
            "data": radar_records
        })

    # 5. Scatter Correlation
    if len(num_cols) >= 2:
        x_col, y_col = num_cols[0], num_cols[1]
        color_col = cat_cols[0] if cat_cols else None
        cols_to_use = [x_col, y_col] + ([color_col] if color_col else [])
        valid_df = df[cols_to_use].dropna()
        if not valid_df.empty:
            sample_df = valid_df.sample(min(200, len(valid_df)))
            scatter_data = []
            for _, row in sample_df.iterrows():
                rec = {
                    x_col: round(float(row[x_col]), 2),
                    y_col: round(float(row[y_col]), 2)
                }
                if color_col:
                    rec[color_col] = str(row[color_col])
                scatter_data.append(rec)

            charts.append({
                "id": f"scatter_{x_col}_{y_col}",
                "type": "scatter",
                "title": f"Correlation Analysis: {y_col} vs {x_col}",
                "xAxis": x_col,
                "yAxis": [y_col],
                "colorBy": color_col,
                "data": scatter_data
            })

    # 6. Combo Chart (Column + Line)
    if date_cols and len(num_cols) >= 2:
        primary_date = date_cols[0]
        bar_col, line_col = num_cols[0], num_cols[1]
        try:
            df_temp = df.dropna(subset=[primary_date]).copy()
            if len(df_temp) > 100:
                grouped = df_temp.groupby(df_temp[primary_date].dt.to_period('M')).agg({bar_col: 'sum', line_col: 'mean'}).reset_index()
                grouped[primary_date] = grouped[primary_date].astype(str)
            else:
                grouped = df_temp.groupby(primary_date).agg({bar_col: 'sum', line_col: 'mean'}).reset_index()
                grouped[primary_date] = grouped[primary_date].astype(str)

            combo_data = []
            for _, row in grouped.head(24).iterrows():
                combo_data.append({
                    primary_date: str(row[primary_date]),
                    bar_col: round(float(row[bar_col]), 2) if not pd.isna(row[bar_col]) else 0.0,
                    line_col: round(float(row[line_col]), 2) if not pd.isna(row[line_col]) else 0.0,
                })

            charts.append({
                "id": f"combo_{bar_col}_{line_col}",
                "type": "combo",
                "title": f"Total {bar_col} (Bars) vs Avg {line_col} (Line)",
                "xAxis": primary_date,
                "barAxis": bar_col,
                "lineAxis": line_col,
                "yAxis": [bar_col, line_col],
                "data": combo_data
            })
        except Exception:
            pass

    # 7. Histogram Frequency Distribution
    if num_cols:
        col = num_cols[0]
        series = df[col].dropna()
        if not series.empty:
            n_bins = min(15, max(5, int(np.sqrt(len(series)))))
            try:
                bins = pd.cut(series, bins=n_bins)
                hist_data = bins.value_counts().sort_index().reset_index()
                hist_data.columns = ['range', 'count']
                hist_records = []
                for _, row in hist_data.iterrows():
                    hist_records.append({
                        "range": str(row['range']),
                        "count": int(row['count'])
                    })
                charts.append({
                    "id": f"hist_{col}",
                    "type": "histogram",
                    "title": f"Frequency Distribution of {col}",
                    "xAxis": "range",
                    "yAxis": ["count"],
                    "data": hist_records
                })
            except Exception:
                pass

    # 8. Gauge Meter
    if num_cols:
        col = num_cols[0]
        series = df[col].dropna()
        if not series.empty:
            total_val = float(series.sum())
            target_val = total_val * 1.20 if total_val > 0 else 100.0
            charts.append({
                "id": "gauge_target_meter",
                "type": "gauge",
                "title": f"{col} Target Attainment ({round((total_val/target_val)*100, 1)}% Target)",
                "xAxis": "name",
                "yAxis": ["value"],
                "data": [
                    {"name": "Achieved", "value": round(total_val, 2), "fill": "#b8d400"},
                    {"name": "Target Target", "value": round(target_val - total_val, 2), "fill": "#2d2f36"}
                ]
            })

    return charts

def get_raw_data(session_id: str, page: int = 1, page_size: int = 50,
                 sort_col: Optional[str] = None, sort_dir: str = 'asc') -> Optional[dict]:
    """Returns paginated raw data rows for Data Table widget."""
    df = get_session_dataframe(session_id)
    if sort_col and sort_col in df.columns:
        df = df.sort_values(by=sort_col, ascending=(sort_dir == 'asc'))
    total = len(df)
    start = (page - 1) * page_size
    slice_df = df.iloc[start:start + page_size]

    records = []
    for _, row in slice_df.iterrows():
        record = {}
        for col in df.columns:
            val = row[col]
            if pd.isna(val) if not isinstance(val, str) else False:
                record[col] = None
            elif isinstance(val, (np.integer, int)):
                record[col] = int(val)
            elif isinstance(val, (np.floating, float)):
                record[col] = round(float(val), 4)
            elif isinstance(val, pd.Timestamp):
                record[col] = str(val.date())
            else:
                record[col] = str(val)
        records.append(record)

    col_types = {}
    for col in df.columns:
        if pd.api.types.is_numeric_dtype(df[col]):
            col_types[col] = 'numeric'
        elif pd.api.types.is_datetime64_any_dtype(df[col]):
            col_types[col] = 'date'
        else:
            col_types[col] = 'categorical'

    return {
        "data": records,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
        "columns": list(df.columns),
        "col_types": col_types,
    }


