from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.routers import auth, scan, reports, dashboard
from app import models
from app.auth import get_password_hash
from app.database import SessionLocal

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SafeNet Japan API",
    description="Anti-Scam & Digital Resilience Platform for Japanese Industry & Government",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(scan.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")

@app.get("/")
def root():
    return {
        "app": "SafeNet Japan",
        "version": "1.0.0",
        "status": "running",
        "docs": "/api/docs"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

# Seed default admin on startup
@app.on_event("startup")
def seed_admin():
    db = SessionLocal()
    try:
        existing = db.query(models.User).filter(models.User.username == "admin").first()
        if not existing:
            admin = models.User(
                username="admin",
                email="admin@safenet.jp",
                full_name="System Administrator",
                hashed_password=get_password_hash("SafeNet2024!"),
                role="admin",
            )
            db.add(admin)

            # Seed demo analyst
            analyst = models.User(
                username="analyst1",
                email="analyst1@safenet.jp",
                full_name="Hanif K - CTI Analyst",
                hashed_password=get_password_hash("Analyst2024!"),
                role="analyst",
            )
            db.add(analyst)
            db.commit()
            print("✅ Seeded default users: admin / SafeNet2024! | analyst1 / Analyst2024!")
    except Exception as e:
        print(f"Seed error: {e}")
    finally:
        db.close()
