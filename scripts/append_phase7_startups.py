"""Append six verified Indian companies. Sources read 7 Dec 2026."""

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATE = "2026-12-07"


def append_csv(name: str, rows: list[dict], fieldnames: list[str]) -> None:
    path = DATA / name
    with path.open("a", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        for row in rows:
            writer.writerow(row)


startups = [
    {
        "id": "cashfree",
        "name": "Cashfree Payments",
        "website": "https://www.cashfree.com/about-us/",
        "domain": "cashfree.com",
        "industry": "fintech",
        "description": "Cashfree Payments is a leader in India's payments landscape, processing $80B annually for over 1 Million+ businesses since 2015.",
        "hq_city": "",
        "hq_region": "",
        "founded_year": "2015",
        "stage": "",
        "employee_count": "",
        "funding_note": "",
        "careers_url": "",
        "hiring_note": "",
        "hiring_source_url": "",
        "tags": "payments;fintech",
        "source_url": "https://www.cashfree.com/about-us/",
        "last_verified": DATE,
    },
    {
        "id": "kissflow",
        "name": "Kissflow",
        "website": "https://kissflow.com/about-us/",
        "domain": "kissflow.com",
        "industry": "saas",
        "description": "Kissflow builds low-code work management software. Its about page says its people, products, and work philosophy have made it one of the best SaaS companies in India.",
        "hq_city": "Chennai",
        "hq_region": "Tamil Nadu",
        "founded_year": "2003",
        "stage": "",
        "employee_count": "350",
        "funding_note": "",
        "careers_url": "",
        "hiring_note": "",
        "hiring_source_url": "",
        "tags": "low-code;saas",
        "source_url": "https://kissflow.com/about-us/",
        "last_verified": DATE,
    },
    {
        "id": "dukaan",
        "name": "Dukaan",
        "website": "https://mydukaan.io/about",
        "domain": "mydukaan.io",
        "industry": "consumer",
        "description": "Dukaan is an e-commerce platform for Indian sellers, with a storefront, catalogue, payments, delivery, and WhatsApp automation in one dashboard.",
        "hq_city": "Bengaluru",
        "hq_region": "Karnataka",
        "founded_year": "2020",
        "stage": "",
        "employee_count": "",
        "funding_note": "",
        "careers_url": "",
        "hiring_note": "",
        "hiring_source_url": "",
        "tags": "ecommerce;consumer",
        "source_url": "https://mydukaan.io/about",
        "last_verified": DATE,
    },
    {
        "id": "inmobi",
        "name": "InMobi",
        "website": "https://advertising.inmobi.com/company",
        "domain": "inmobi.com",
        "industry": "software",
        "description": "InMobi is a mobile advertising company. The company history page says it was founded as Mkhoj in Mumbai, India, in 2007 and later rebranded to InMobi.",
        "hq_city": "Mumbai",
        "hq_region": "",
        "founded_year": "2007",
        "stage": "",
        "employee_count": "",
        "funding_note": "",
        "careers_url": "",
        "hiring_note": "",
        "hiring_source_url": "",
        "tags": "advertising;mobile",
        "source_url": "https://advertising.inmobi.com/company",
        "last_verified": DATE,
    },
    {
        "id": "freshworks",
        "name": "Freshworks",
        "website": "https://www.freshworks.com/company/about/",
        "domain": "freshworks.com",
        "industry": "saas",
        "description": "Freshworks provides AI-first service software for customer and employee experiences. The contact page lists offices in Chennai, Bengaluru, and Hyderabad, India.",
        "hq_city": "Chennai",
        "hq_region": "Tamil Nadu",
        "founded_year": "2010",
        "stage": "",
        "employee_count": "",
        "funding_note": "",
        "careers_url": "",
        "hiring_note": "",
        "hiring_source_url": "",
        "tags": "saas;customer-service",
        "source_url": "https://www.freshworks.com/company/about/",
        "last_verified": DATE,
    },
    {
        "id": "delhivery",
        "name": "Delhivery",
        "website": "https://www.delhivery.com/about-us",
        "domain": "delhivery.com",
        "industry": "software",
        "description": "Delhivery is India's largest fully integrated logistics provider. The about page says it aims to build the operating system for commerce and lists a Gurgaon corporate location.",
        "hq_city": "Gurgaon",
        "hq_region": "Haryana",
        "founded_year": "2011",
        "stage": "",
        "employee_count": "",
        "funding_note": "",
        "careers_url": "",
        "hiring_note": "",
        "hiring_source_url": "",
        "tags": "logistics;software",
        "source_url": "https://www.delhivery.com/about-us",
        "last_verified": DATE,
    },
]


def founder(startup_id, slug, name, role, bio, url, email="", email_type="none", confidence="unknown"):
    return {
        "id": f"{startup_id}-{slug}",
        "startup_id": startup_id,
        "name": name,
        "role": role,
        "bio": bio,
        "bio_url": url,
        "profile_url": "",
        "email": email,
        "email_type": email_type,
        "confidence": confidence,
        "verification_status": confidence,
        "verification_detail": "printed_on_company_page" if email else "",
        "contact_source_url": (
            "https://kissflow.com/contact/"
            if email == "india@kissflow.com"
            else "https://mydukaan.io/press"
            if email == "press@mydukaan.io"
            else (url if email else "")
        ),
        "last_verified": DATE,
    }


founders = [
    founder("cashfree", "akash-sinha", "Akash Sinha", "CEO/ Co-Founder", "The about page lists Akash Sinha as CEO/ Co-Founder.", "https://www.cashfree.com/about-us/"),
    founder("cashfree", "reeju-datta", "Reeju Datta", "Co-Founder", "The about page lists Reeju Datta as Co-Founder.", "https://www.cashfree.com/about-us/"),
    founder(
        "kissflow",
        "suresh-sambandam",
        "Suresh Sambandam",
        "CEO & Founder",
        "Kissflow's about page names Suresh as CEO & Founder; the 2021 rebrand note names Suresh Sambandam.",
        "https://kissflow.com/about-us/",
        "india@kissflow.com",
        "role",
        "publicly_confirmed",
    ),
    founder(
        "dukaan",
        "suumit-shah",
        "Suumit Shah",
        "Founder & CEO",
        "The about page lists Suumit Shah as Founder & CEO.",
        "https://mydukaan.io/about",
        "press@mydukaan.io",
        "role",
        "publicly_confirmed",
    ),
    founder("dukaan", "subhash-choudhary", "Subhash Choudhary", "Co-founder & CTO", "The about page lists Subhash Choudhary as Co-founder & CTO.", "https://mydukaan.io/about"),
    founder("inmobi", "naveen-tewari", "Naveen Tewari", "Founder & Chief Executive Officer", "The leadership page lists Naveen Tewari as Founder & CEO of InMobi & Glance.", "https://advertising.inmobi.com/company/leadership"),
    founder("inmobi", "abhay-singhal", "Abhay Singhal", "Co-Founder, InMobi & CEO, InMobi Advertising", "The leadership page lists Abhay Singhal as Co-Founder.", "https://advertising.inmobi.com/company/leadership"),
    founder("freshworks", "girish-mathrubootham", "Girish Mathrubootham", "Founder and Executive Chairman", "The Freshworks Promise page names Girish Mathrubootham as Founder and Executive Chairman.", "https://www.freshworks.com/the-freshworks-promise/"),
    founder("delhivery", "sahil-barua", "Sahil Barua", "Managing Director and Chief Executive Officer", "The governance page lists Sahil Barua as Managing Director and Chief Executive Officer.", "https://www.delhivery.com/company/governance"),
    founder("delhivery", "kapil-bharati", "Kapil Bharati", "Executive Director and CTO", "The governance page lists Kapil Bharati as Executive Director and CTO.", "https://www.delhivery.com/company/governance"),
]


def ev(eid, etype, eid2, field, url, fact):
    return {
        "id": eid,
        "entity_type": etype,
        "entity_id": eid2,
        "field": field,
        "url": url,
        "fact": fact,
        "collected_on": DATE,
        "confidence": "recorded",
    }


evidence = []
for s in startups:
    evidence.append(ev(f"ev-startup-{s['id']}-website", "startup", s["id"], "website", s["website"], s["website"]))
    evidence.append(ev(f"ev-startup-{s['id']}-description", "startup", s["id"], "description", s["website"], s["description"]))
    if s["hq_city"]:
        url = s["website"]
        if s["id"] == "dukaan":
            url = "https://mydukaan.io/press"
        elif s["id"] == "kissflow":
            url = "https://kissflow.com/contact/"
        elif s["id"] == "freshworks":
            url = "https://www.freshworks.com/contact/"
        elif s["id"] == "delhivery":
            url = "https://www.delhivery.com/about-us"
        elif s["id"] == "inmobi":
            url = "https://advertising.inmobi.com/company"
        evidence.append(ev(f"ev-startup-{s['id']}-hq-city", "startup", s["id"], "hq_city", url, s["hq_city"]))
    if s["hq_region"]:
        url = s["website"]
        if s["id"] == "kissflow":
            url = "https://kissflow.com/contact/"
        elif s["id"] == "freshworks":
            url = "https://www.freshworks.com/contact/"
        elif s["id"] == "dukaan":
            url = "https://mydukaan.io/press"
        elif s["id"] == "delhivery":
            url = "https://www.delhivery.com/about-us"
        evidence.append(ev(f"ev-startup-{s['id']}-hq-region", "startup", s["id"], "hq_region", url, s["hq_region"]))
    if s["founded_year"]:
        url = s["website"]
        if s["id"] == "freshworks":
            url = "https://www.freshworks.com/the-freshworks-promise/"
        elif s["id"] == "dukaan":
            url = "https://mydukaan.io/press"
        evidence.append(ev(f"ev-startup-{s['id']}-founded-year", "startup", s["id"], "founded_year", url, s["founded_year"]))
    if s["employee_count"]:
        evidence.append(ev(f"ev-startup-{s['id']}-employee-count", "startup", s["id"], "employee_count", s["website"], s["employee_count"]))

for f in founders:
    evidence.append(ev(f"ev-founder-{f['id']}-name", "founder", f["id"], "name", f["bio_url"], f["name"]))
    evidence.append(ev(f"ev-founder-{f['id']}-role", "founder", f["id"], "role", f["bio_url"], f["role"]))
    if f["bio"]:
        evidence.append(ev(f"ev-founder-{f['id']}-bio", "founder", f["id"], "bio", f["bio_url"], f["bio"]))
    if f["email"]:
        evidence.append(ev(f"ev-founder-{f['id']}-email", "founder", f["id"], "email", f["contact_source_url"] or f["bio_url"], f["email"]))

startup_fields = list(startups[0].keys())
founder_fields = list(founders[0].keys())
evidence_fields = list(evidence[0].keys())

existing = {row["id"] for row in csv.DictReader((DATA / "startups.csv").open(encoding="utf-8"))}
if "cashfree" in existing:
    raise SystemExit("Phase 7 startups already present.")

append_csv("startups.csv", startups, startup_fields)
append_csv("founders.csv", founders, founder_fields)
append_csv("sources.csv", evidence, evidence_fields)
print(f"appended {len(startups)} startups, {len(founders)} founders, {len(evidence)} evidence")
