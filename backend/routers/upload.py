from fastapi import APIRouter, File, UploadFile, HTTPException
from services.data_engine import process_upload, clean_dataframe, profile_dataframe, DATA_STORE
import uuid

router = APIRouter()

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith((".csv", ".xls", ".xlsx")):
        raise HTTPException(status_code=400, detail="Only CSV and Excel files are supported")
    
    try:
        contents = await file.read()
        
        # 1. Read to DataFrame
        df = process_upload(contents, file.filename)
        
        # 2. Clean Data (Basic)
        df_clean = clean_dataframe(df)
        
        # 3. Profile Data
        profile = profile_dataframe(df_clean)
        
        # 4. Generate Session ID and Store Data
        session_id = str(uuid.uuid4())
        DATA_STORE[session_id] = df_clean
        
        return {
            "session_id": session_id,
            "filename": file.filename,
            "profile": profile
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process file: {str(e)}")
