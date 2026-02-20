"""
Fake Profile Detection — ML Risk Scoring Microservice
FastAPI application providing profile risk analysis endpoints.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from scoring import calculate_risk_score

app = FastAPI(
    title="Fake Profile Risk Scoring API",
    description="Heuristic ML engine for detecting fake social media profiles",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProfileInput(BaseModel):
    username: str = Field(..., min_length=1)
    bio: Optional[str] = ""
    followers: int = Field(0, ge=0)
    following: int = Field(0, ge=0)
    account_age_days: int = Field(1, ge=0)
    total_posts: int = Field(0, ge=0)
    profile_picture: Optional[str] = ""
    is_default_picture: bool = False
    avg_likes: float = Field(0, ge=0)
    avg_comments: float = Field(0, ge=0)
    website: Optional[str] = ""
    location: Optional[str] = ""
    avg_posts_per_week: float = Field(0, ge=0)


class BatchInput(BaseModel):
    profiles: list[ProfileInput]


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ml-risk-scoring"}


@app.post("/analyze")
def analyze_profile(profile: ProfileInput):
    """Analyze a single profile and return risk assessment."""
    try:
        result = calculate_risk_score(profile.model_dump())
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/analyze-batch")
def analyze_batch(batch: BatchInput):
    """Analyze multiple profiles in batch."""
    try:
        results = []
        for profile in batch.profiles:
            result = calculate_risk_score(profile.model_dump())
            result["username"] = profile.username
            results.append(result)

        high_risk = sum(1 for r in results if r["risk_level"] == "high")
        medium_risk = sum(1 for r in results if r["risk_level"] == "medium")
        low_risk = sum(1 for r in results if r["risk_level"] == "low")

        return {
            "success": True,
            "data": {
                "results": results,
                "summary": {
                    "total": len(results),
                    "high_risk": high_risk,
                    "medium_risk": medium_risk,
                    "low_risk": low_risk,
                    "avg_risk_score": round(
                        sum(r["risk_score"] for r in results) / len(results), 1
                    ) if results else 0
                }
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch analysis failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
