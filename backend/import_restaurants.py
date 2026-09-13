import csv
import os
import random

from dotenv import load_dotenv
from supabase import create_client


CATEGORIES = [
    "restaurants",
    "hotels",
    "bakeries",
    "cafes",
    "school-college-cafeterias",
    "hospital-kitchens",
]

load_dotenv()
supabase_url = os.environ["SUPABASE_URL"].strip().strip('"').strip("'")
supabase_url = supabase_url.replace("/rest/v1/", "").replace("/rest/v1", "").rstrip("/")
supabase_key = os.environ["SUPABASE_KEY"].strip().strip('"').strip("'")
client = create_client(supabase_url, supabase_key)

csv_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "data", "restaurant.csv")
with open(csv_path, encoding="utf-8-sig", newline="") as source:
    rows = list(csv.DictReader(source))

records = []
for row in rows:
    records.append({
        **row,
        "Restaurant ID": int(row["Restaurant ID"]),
        "Country Code": int(row["Country Code"]),
        "Longitude": float(row["Longitude"]),
        "Latitude": float(row["Latitude"]),
        "category": random.choice(CATEGORIES),
        "complaints": 0,
    })

try:
    for start in range(0, len(records), 500):
        client.table("restaurant_directory").upsert(records[start:start + 500]).execute()
except Exception as exc:
    if "category" in str(exc) or "complaints" in str(exc):
        raise RuntimeError(
            "restaurant_directory needs category (text) and complaints (integer, default 0) "
            "columns. Add them in Supabase Table Editor, then rerun this script."
        ) from exc
    raise

print(f"Imported {len(records)} restaurants across {len(CATEGORIES)} categories.")
