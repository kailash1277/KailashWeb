import os
from pathlib import Path
import uvicorn
from dotenv import load_dotenv
import app as _app_pkg  # noqa: F401 - initializes .env and SQLAlchemy compatibility
from app.config import is_production

ENV_PATH = Path(__file__).resolve().parent / ".env"
if ENV_PATH.is_file():
    load_dotenv(dotenv_path=ENV_PATH, override=False)

if __name__ == "__main__":
    prod = is_production()
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0" if prod else "127.0.0.1")
    reload_enabled = (not prod) and os.getenv("UVICORN_RELOAD", "true").strip().lower() == "true"
    print(f"Starting OORUM BLOOD API Server on http://{host}:{port} (reload={reload_enabled})")
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=reload_enabled,
        proxy_headers=True,
        forwarded_allow_ips="*",
    )
