import json
import os
import pandas as pd
import numpy as np

CONVERT_TO_IMPERIAL = True
KG_TO_LB = 2.20462262185

# 1. Configuration for your 4 target sheets
FILES_CONFIG = [
    {
        "file": "5yravg masterfile.xlsx",
        "sheet": "All Years Dry Bean P data",
        "output_json": "p_5yr_avg.json",
        "type": "P"
    },
    {
        "file": "5yravg masterfile.xlsx",
        "sheet": "All Years Dry Bean N data",
        "output_json": "n_5yr_avg.json",
        "type": "N"
    },
    {
        "file": "Dry Bean Masterfile (testing).xlsx",
        "sheet": "All Years Dry Bean N Data",
        "output_json": "n_2026.json",
        "type": "N"
    },
    {
        "file": "Dry Bean Masterfile (testing).xlsx",
        "sheet": "All Years Dry Bean P Data",
        "output_json": "p_2026.json",
        "type": "P"
    }
]

# 1. Group strictly by Site, Crop, and Trt so each Trt (1-10) produces ONE single record
GROUP_COLS_COMMON = ["Site", "Crop", "Trt"]
GROUP_COLS_N = []
GROUP_COLS_P = []


# Keep SiteYear and Plot/Rep out of the average
DROP_COLS = ["Plot", "Rep", "SiteYear"]


def clean_and_aggregate(df, trial_type, exclude_outliers=False):
    # 1. Clean whitespace from column headers
    df.columns = [str(c).strip() for c in df.columns]
    
    # 2. Standardize 'SITE' -> 'Site' and fix missing parenthesis BEFORE touching df["Site"]
    rename_map = {}
    for col in df.columns:
        if col.lower() == "site":
            rename_map[col] = "Site"
        elif col.lower() == "crop":
            rename_map[col] = "Crop"
        elif col == "Total P Cost ($/ha":
            rename_map[col] = "Total P Cost ($/ha)"
    df = df.rename(columns=rename_map)

    # 3. Now safely normalize Site and Crop casing/whitespace
    df["Site"] = df["Site"].fillna("N/A").astype(str).str.strip().str.title()
    df["Crop"] = df["Crop"].fillna("N/A").astype(str).str.strip().str.title()

    # Filter to only keep Treatments 1 through 10
    if "Trt" in df.columns:
        df["Trt_Num"] = pd.to_numeric(df["Trt"], errors="coerce")
        df = df[df["Trt_Num"].isin(range(1, 11))].copy()
        df["Trt"] = df["Trt_Num"].astype(int)
        df = df.drop(columns=["Trt_Num"])

    # Optional: Filter out rows flagged in 'Outlier Check'
    if exclude_outliers and "Outlier Check" in df.columns:
        df = df[df["Outlier Check"].isna() | (df["Outlier Check"].astype(str).str.strip().isin(["", "0", "False", "FALSE", "No", "NO"]))]

    # Determine grouping keys based on N vs P sheet
    extra_keys = GROUP_COLS_N if trial_type == "N" else GROUP_COLS_P
    group_keys = [c for c in (GROUP_COLS_COMMON + extra_keys) if c in df.columns]

    # Fill NaNs in text grouping keys (keep Trt numeric so it sorts 1..10 cleanly)
    for col in group_keys:
        if col != "Trt":
            df[col] = df[col].fillna("N/A").astype(str).str.strip()

    # Separate numeric columns (to average) from text columns
    numeric_cols = []
    text_cols = []
    for col in df.columns:
        if col in group_keys or col in DROP_COLS:
            continue
        converted = pd.to_numeric(df[col], errors="coerce")
        if converted.notna().sum() > 0:
            df[col] = converted.fillna(0)
            numeric_cols.append(col)
        else:
            df[col] = df[col].fillna("").astype(str).str.strip()
            text_cols.append(col)

    # Build aggregation dictionary: mean for numbers, first value for text labels
    agg_rules = {col: "mean" for col in numeric_cols}
    for col in text_cols:
        agg_rules[col] = "first"

    # Track how many total plots/reps were averaged
    df["Plot_Count"] = 1
    agg_rules["Plot_Count"] = "count"

    # Group by location/crop/treatment (1-10) and sort numerically by Trt
    grouped_df = df.groupby(group_keys, as_index=False).agg(agg_rules)
    grouped_df = grouped_df.sort_values(by=["Site", "Crop", "Trt"])

    # Round averaged floats to 4 decimal places and replace any remaining NaNs with 0
    grouped_df[numeric_cols] = grouped_df[numeric_cols].round(4).fillna(0)
    grouped_df[text_cols] = grouped_df[text_cols].fillna("")

    if CONVERT_TO_IMPERIAL:
        if "Seed rate (kg/ac)" in grouped_df:
            grouped_df["Seed rate (lb/ac)"] = (
                grouped_df.pop("Seed rate (kg/ac)") * KG_TO_LB
            ).round(4)
        if "SaskatchewanCosts.Seed Cost $kg" in grouped_df:
            grouped_df["SaskatchewanCosts.Seed Cost $lb"] = (
                grouped_df.pop("SaskatchewanCosts.Seed Cost $kg") / KG_TO_LB
            ).round(4)

    # Restructure into a nested dictionary keyed by Location (Site) -> list of Treatments
    structured_by_site = {}
    for _, row in grouped_df.iterrows():
        record = row.to_dict()
        site_name = record["Site"]
        if site_name not in structured_by_site:
            structured_by_site[site_name] = []
        structured_by_site[site_name].append(record)

    return structured_by_site

# 2. Run processing for all 4 sheets
os.makedirs("calculator_data", exist_ok=True)

for cfg in FILES_CONFIG:
    print(f"Processing '{cfg['sheet']}' from '{cfg['file']}'...")
    
    excel_file = pd.ExcelFile(cfg["file"])
    target_clean = cfg["sheet"].strip().lower()
    
    matched_sheet = next(
        (s for s in excel_file.sheet_names if s.strip().lower() == target_clean),
        None
    )
    
    if matched_sheet is None:
        print(f"ERROR: Could not find '{cfg['sheet']}'. Available sheets are: {excel_file.sheet_names}")
        continue

    raw_df = excel_file.parse(matched_sheet)
    aggregated_data = clean_and_aggregate(raw_df, cfg["type"], exclude_outliers=False)
    
    out_path = os.path.join("calculator_data", cfg["output_json"])
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(aggregated_data, f, indent=2)
        
    print(f" -> Saved {len(aggregated_data)} locations to {out_path}")

print("\nAll 4 JSON files are ready in the 'calculator_data' folder!")
