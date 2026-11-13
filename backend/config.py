"""ShelfSignal - Backend Configuration
Defines paths, application settings, and dataset schemas.
"""

import os
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory

# Root directory of the ShelfSignal project
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent

# Vercel bundles the seed data on a read-only filesystem. Each function
# instance gets a writable copy for its CSV imports and demo price edits.
ON_VERCEL = os.getenv("VERCEL") == "1"
DATA_DIR = PROJECT_ROOT / "data"
if ON_VERCEL:
    _runtime_directory = TemporaryDirectory(prefix="shelfsignal-")
    DATA_DIR = copytree(DATA_DIR, Path(_runtime_directory.name) / "data")

RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
MODEL_DIR = PROJECT_ROOT / "models"
REPORT_DIR = PROJECT_ROOT / "reports"
FRONTEND_DIST_DIR = PROJECT_ROOT / "frontend" / "dist"

# Default files
TRAIN_FILE = RAW_DATA_DIR / "train.csv"
TEST_FILE = RAW_DATA_DIR / "test.csv"
SAMPLE_SUBMISSION_FILE = RAW_DATA_DIR / "sample_submission.csv"

CLEAN_DATA_FILE = PROCESSED_DATA_DIR / "train_clean.csv"
MONTHLY_DATA_FILE = PROCESSED_DATA_DIR / "monthly_sales.csv"
DAILY_TOTAL_FILE = PROCESSED_DATA_DIR / "daily_total_sales.csv"
METADATA_FILE = PROCESSED_DATA_DIR / "dataset_metadata.json"
QUALITY_REPORT_FILE = PROCESSED_DATA_DIR / "data_quality_report.json"

if not ON_VERCEL:
    for directory in (RAW_DATA_DIR, PROCESSED_DATA_DIR, MODEL_DIR, REPORT_DIR):
        directory.mkdir(parents=True, exist_ok=True)

# Required dataset columns
REQUIRED_COLUMNS = ["date", "store", "item", "sales"]

# API and Server configuration
PORT = int(os.getenv("PORT", 8000))
HOST = os.getenv("HOST", "0.0.0.0")
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = os.getenv("DEBUG", "false").lower() == "true"
APP_NAME = "ShelfSignal"
APP_VERSION = "2.0.0"
API_PREFIX = "/api"
