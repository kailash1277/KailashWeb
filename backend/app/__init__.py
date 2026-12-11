"""
OORUM BLOOD Backend Package Initialization.

1. Loads backend/.env early (without overriding host/platform environment variables).
2. Provides a pure-Python fallback for SQLAlchemy Cython extensions when Windows
   Application Control / Smart App Control blocks unsigned *_cy.pyd DLLs.
"""

import importlib.util
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"
if ENV_PATH.is_file():
    load_dotenv(dotenv_path=ENV_PATH, override=False)


class _SQLAlchemyPurePythonFinder:
    """Fallback finder that loads SQLAlchemy's pure-Python *_cy.py modules if *.pyd is blocked."""

    def find_spec(self, fullname, path, target=None):
        if not fullname.startswith("sqlalchemy.") or not fullname.endswith("_cy"):
            return None
        if not path:
            return None
        module_name = fullname.rsplit(".", 1)[-1]
        for entry in path:
            py_path = os.path.join(entry, f"{module_name}.py")
            if os.path.isfile(py_path):
                return importlib.util.spec_from_file_location(fullname, py_path)
        return None


def _ensure_sqlalchemy_importable():
    try:
        import sqlalchemy  # noqa: F401
    except ImportError as exc:
        if "DLL load failed" not in str(exc) and "Application Control" not in str(exc):
            raise
        for key in list(sys.modules):
            if key == "sqlalchemy" or key.startswith("sqlalchemy."):
                del sys.modules[key]
        if not any(isinstance(f, _SQLAlchemyPurePythonFinder) for f in sys.meta_path):
            sys.meta_path.insert(0, _SQLAlchemyPurePythonFinder())
        import sqlalchemy  # noqa: F401


_ensure_sqlalchemy_importable()
