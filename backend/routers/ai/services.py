import json
import logging
from typing import Any
from fastapi import HTTPException

from routers.inspector.services import _require_supabase
from routers.civilian.services import _get_gemini_client

logger = logging.getLogger("ai_service")


def ask_manager_rag(question: str) -> dict:
    """
    RAG-based AI Assistant for Safety Managers:
    1. Fetches live database records (establishments, complaints, inspections, past reports) from Supabase.
    2. Builds a structured context object.
    3. Invokes Gemini 1.5 Flash to generate a grounded, factual answer to the manager's query.
    """
    if not question or not question.strip():
        raise HTTPException(status_code=400, detail="Question string cannot be empty.")

    supabase_client = _require_supabase()

    # 1. Fetch live database snapshots
    try:
        rest_res = supabase_client.table("restaurant_directory").select("*").limit(40).execute()
        restaurants = rest_res.data or []
    except Exception as exc:
        logger.warning("RAG could not fetch restaurant_directory: %s", exc)
        restaurants = []

    try:
        comp_res = supabase_client.table("complaints").select("*").order("created_at", desc=True).limit(30).execute()
        complaints = comp_res.data or []
    except Exception as exc:
        logger.warning("RAG could not fetch complaints: %s", exc)
        complaints = []

    try:
        insp_res = supabase_client.table("inspections").select("*").order("created_at", desc=True).limit(20).execute()
        inspections = insp_res.data or []
    except Exception as exc:
        logger.warning("RAG could not fetch inspections: %s", exc)
        inspections = []

    try:
        report_res = supabase_client.table("past_reports").select("*").order("date", desc=True).limit(20).execute()
        past_reports = report_res.data or []
    except Exception as exc:
        logger.warning("RAG could not fetch past_reports: %s", exc)
        past_reports = []

    # Format sample snippets for AI context
    rest_summary = [
        {
            "id": r.get("Restaurant ID"),
            "name": r.get("Restaurant Name"),
            "city": r.get("City"),
            "complaints_count": r.get("complaints", 0),
            "locality": r.get("Locality"),
        }
        for r in restaurants[:25]
    ]

    comp_summary = [
        {
            "complaint_id": c.get("complaint_id"),
            "restaurant": c.get("restaurant_data", {}).get("restaurant_name") or c.get("restaurant_data", {}).get("Restaurant Name"),
            "city": c.get("restaurant_data", {}).get("city"),
            "hazard_context": c.get("context", "")[:200],
            "status": c.get("status"),
            "created_at": c.get("created_at"),
        }
        for c in complaints[:20]
    ]

    insp_summary = [
        {
            "inspection_id": i.get("inspection_id"),
            "restaurant": i.get("restaurant_data", {}).get("Restaurant Name") or i.get("restaurant"),
            "date": i.get("scheduled_date"),
            "time": i.get("scheduled_time"),
            "inspectors_count": len(i.get("inspector_ids", [])),
            "status": i.get("status"),
        }
        for i in inspections[:15]
    ]

    prompt = (
        "You are the Intelligent Food Inspection System AI RAG Assistant for Safety Managers.\n"
        "You have real-time access to the live Supabase system database records:\n\n"
        "=== DATABASE CONTEXT ===\n"
        f"Registered Establishments ({len(restaurants)} total):\n{json.dumps(rest_summary, indent=2)}\n\n"
        f"Active & Recent Complaints ({len(complaints)} total):\n{json.dumps(comp_summary, indent=2)}\n\n"
        f"Running Field Inspections Queue ({len(inspections)} total):\n{json.dumps(insp_summary, indent=2)}\n"
        "========================\n\n"
        f"Safety Manager Question: \"{question.strip()}\"\n\n"
        "Instructions:\n"
        "1. Answer the manager's question clearly, objectively, and accurately.\n"
        "2. Ground your response strictly in the database context provided above.\n"
        "3. Cite specific establishment names, cities, complaint IDs, and dates where relevant.\n"
        "4. Suggest actionable next steps for the manager (e.g. scheduling inspections for high-complaint establishments).\n"
        "5. Use GitHub-style markdown formatting with bold text highlights and clean bullet points."
    )

    try:
        gemini_client = _get_gemini_client()
        response = gemini_client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )
        answer_text = (response.text or "").strip()
    except Exception as exc:
        logger.error("Gemini RAG assistant failed: %s", exc)
        answer_text = (
            f"Based on the system database, we have {len(restaurants)} registered establishments, "
            f"{len(complaints)} active complaints, and {len(inspections)} running inspections queue items. "
            f"Details: {exc}"
        )

    # Extract entity mentions for UI tags
    ref_restaurants = [r.get("Restaurant Name") for r in restaurants if r.get("Restaurant Name") and r.get("Restaurant Name") in answer_text]
    ref_complaints = [c.get("complaint_id") for c in complaints if c.get("complaint_id") and c.get("complaint_id") in answer_text]

    return {
        "question": question,
        "answer": answer_text,
        "referenced_establishments": list(set(ref_restaurants)),
        "referenced_complaints": list(set(ref_complaints)),
    }


def get_priority_inspection_queue() -> dict:
    """
    Computes Priority Inspection Queue for Safety Managers:
    1. Evaluates all establishments and active complaints.
    2. Calculates a Critical Risk Score (0 - 100).
    3. Generates 3 Explainability Points for each prioritized establishment detailing why it needs inspection.
    """
    supabase_client = _require_supabase()

    try:
        rest_res = supabase_client.table("restaurant_directory").select("*").execute()
        restaurants = rest_res.data or []
    except Exception as exc:
        logger.warning("Could not fetch restaurant_directory for priority queue: %s", exc)
        restaurants = []

    try:
        comp_res = supabase_client.table("complaints").select("*").execute()
        complaints = comp_res.data or []
    except Exception as exc:
        logger.warning("Could not fetch complaints for priority queue: %s", exc)
        complaints = []

    # Map complaints count per restaurant
    complaint_counts: dict[str, int] = {}
    complaint_contexts: dict[str, list[str]] = {}

    for c in complaints:
        r_id = str(c.get("restaurant_data", {}).get("restaurant_id") or c.get("restaurant_id") or "")
        r_name = c.get("restaurant_data", {}).get("restaurant_name") or c.get("restaurant_data", {}).get("Restaurant Name") or ""
        key = r_id or r_name
        if key:
            complaint_counts[key] = complaint_counts.get(key, 0) + 1
            if key not in complaint_contexts:
                complaint_contexts[key] = []
            if c.get("context"):
                complaint_contexts[key].append(c.get("context"))

    priority_items = []
    emergency_count = 0
    high_count = 0

    for r in restaurants:
        r_id = str(r.get("Restaurant ID") or r.get("id") or "")
        r_name = r.get("Restaurant Name") or r.get("name") or "Establishment"
        city = r.get("City") or r.get("city") or "Solapur"
        address = r.get("Address") or r.get("address") or "Central District"
        category = (r.get("category") or "").lower()
        db_comp_count = int(r.get("complaints") or 0)

        active_comps = max(db_comp_count, complaint_counts.get(r_id, 0), complaint_counts.get(r_name, 0))

        # Calculate Critical Risk Score (0 - 100)
        score = 25  # Base baseline

        # Factor 1: Active Civilian Complaints
        score += min(active_comps * 15, 45)

        # Factor 2: High Risk Category (Hotels, Bakeries, School/College Cafeterias, Hospital Kitchens)
        if any(cat in category for cat in ["hotel", "bakery", "school", "college", "hospital", "cafeteria"]):
            score += 15

        # Factor 3: Location / City High Density Risk
        if city.lower() in ["solapur", "pune", "mumbai"]:
            score += 10

        # Cap score at 98 max
        critical_score = min(score, 98)

        # Determine Priority Level
        if critical_score >= 75:
            priority_level = "Emergency"
            emergency_count += 1
        elif critical_score >= 50:
            priority_level = "High"
            high_count += 1
        else:
            priority_level = "Medium"

        # Generate 3 Explainability Points explaining why this establishment was prioritized
        reasons = []
        if active_comps > 0:
            reasons.append(
                f"CRITICAL COMPLAINT FREQUENCY: {active_comps} active civilian hazard complaint(s) reported requiring urgent on-site audit."
            )
        else:
            reasons.append(
                "ROUTINE SANITATION AUDIT DUE: Scheduled periodic inspection window open for compliance verification."
            )

        if any(cat in category for cat in ["hotel", "bakery", "school", "college", "hospital", "cafeteria"]):
            reasons.append(
                f"HIGH COMMUNITY EXPOSURE: Classified under '{category.title() if category else 'High Footfall'}' category with elevated daily public consumer exposure."
            )
        else:
            reasons.append(
                "HYGIENE SCREENING RISK: High density urban food establishment with multi-item storage and preparation zones."
            )

        reasons.append(
            f"LOCATION RISK INDEX: Located in {city} food cluster district requiring priority health safety officer dispatch."
        )

        suggested_check = [
          "Temperature control & cold storage",
          "Hygiene & staff sanitization",
          "Cross-contamination controls",
          "Expired & spoiled food screening",
        ]

        priority_items.append(
            {
                "id": f"PRIO-{r_id}",
                "restaurant_id": r_id,
                "restaurant_name": r_name,
                "city": city,
                "address": address,
                "critical_score": critical_score,
                "priority_level": priority_level,
                "active_complaints_count": active_comps,
                "last_audit_date": "Uninspected (120+ days)",
                "explainability_points": reasons,
                "suggested_checklist": suggested_check,
            }
        )

    # Sort priority queue by critical_score descending and limit to top 5 most critical
    priority_items.sort(key=lambda x: x["critical_score"], reverse=True)
    top_5_priority = priority_items[:5]

    top_emergency = sum(1 for item in top_5_priority if item["priority_level"] == "Emergency")
    top_high = sum(1 for item in top_5_priority if item["priority_level"] == "High")

    return {
        "records": top_5_priority,
        "total_priority_count": len(top_5_priority),
        "emergency_count": top_emergency,
        "high_count": top_high,
    }
