
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.notifications import router as notifications_router
from app.config import settings
from app.database import Base, engine
from app.routers.evidence import router as evidence_router
# Import all models before creating database tables
from app.models import User, Farmer, Claim, AuditLog

from app.routers.claims import router as claims_router
from app.routers.auth import router as auth_router
from app.routers.farmers import router as farmers_router
from app.routers.disasters import router as disasters_router
from app.routers.policy import router as policy_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered 72-Hour Crop Claim Guardian",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to KisanSetu API",
        "status": "running",
        "mock_mode": settings.MOCK_MODE
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "database": "connected"
    }


app.include_router(claims_router)
app.include_router(auth_router)
app.include_router(farmers_router)
app.include_router(notifications_router)
app.include_router(disasters_router)
app.include_router(policy_router)
app.include_router(evidence_router)