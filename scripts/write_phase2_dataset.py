"""Write the Phase 2 sample from pages read on 7 Dec 2026. Not a scraper."""

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATE = "2026-12-07"

STARTUP_FIELDS = [
    "id",
    "name",
    "website",
    "domain",
    "industry",
    "description",
    "hq_city",
    "hq_region",
    "founded_year",
    "stage",
    "employee_count",
    "funding_note",
    "careers_url",
    "hiring_note",
    "hiring_source_url",
    "tags",
    "source_url",
    "last_verified",
]
FOUNDER_FIELDS = [
    "id",
    "startup_id",
    "name",
    "role",
    "bio",
    "bio_url",
    "profile_url",
    "email",
    "email_type",
    "confidence",
    "verification_status",
    "verification_detail",
    "contact_source_url",
    "last_verified",
]
EVIDENCE_FIELDS = [
    "id",
    "entity_type",
    "entity_id",
    "field",
    "url",
    "fact",
    "collected_on",
    "confidence",
]


def startup(**kwargs):
    row = {key: "" for key in STARTUP_FIELDS}
    row.update(kwargs)
    row["last_verified"] = DATE
    return row


def founder(
    startup_id,
    slug,
    name,
    role,
    bio,
    url,
    email="",
    email_type="none",
    confidence="unknown",
    verification_status="unknown",
    verification_detail="",
    contact_source_url="",
):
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
        "verification_status": verification_status,
        "verification_detail": verification_detail,
        "contact_source_url": contact_source_url,
        "last_verified": DATE,
    }


startups = [
    startup(
        id="postman",
        name="Postman",
        website="https://www.postman.com/company/",
        domain="postman.com",
        industry="developer-tools",
        description="Postman is an API platform for building and using APIs. The company page says it is headquartered in San Francisco and was founded in Bangalore, where it still has an office.",
        hq_city="San Francisco",
        stage="Series D",
        funding_note="Closed a $225 million Series D led by Insight Partners.",
        tags="API;developer-tools",
        source_url="https://www.postman.com/company/",
    ),
    startup(
        id="chargebee",
        name="Chargebee",
        website="https://www.chargebee.com/company/",
        domain="chargebee.com",
        industry="saas",
        description="Chargebee provides the revenue infrastructure for AI, SaaS, and consumer subscription businesses.",
        tags="billing;subscriptions",
        source_url="https://www.chargebee.com/company/",
    ),
    startup(
        id="clevertap",
        name="CleverTap",
        website="https://clevertap.com/about-us/",
        domain="clevertap.com",
        industry="saas",
        description="CleverTap is an all-in-one customer engagement platform. The about page says it was founded in 2013, lists San Francisco as global headquarters, and also lists Mumbai and Bengaluru.",
        hq_city="San Francisco",
        founded_year="2013",
        stage="Series D",
        funding_note="Raised US$105 million in Series D funding led by CDPQ in August 2022.",
        tags="customer-engagement;saas",
        source_url="https://clevertap.com/about-us/",
    ),
    startup(
        id="practo",
        name="Practo",
        website="https://www.practo.com/company/leadership",
        domain="practo.com",
        industry="healthtech",
        description="Practo's leadership page describes it as India's first digital healthcare company, building software so people can reach doctors and care.",
        founded_year="2008",
        tags="healthcare;healthtech",
        source_url="https://www.practo.com/company/leadership",
    ),
    startup(
        id="sarvam",
        name="Sarvam AI",
        website="https://www.sarvam.ai/about-us",
        domain="sarvam.ai",
        industry="ai",
        description="Sarvam builds a full-stack AI platform developed, deployed, and governed in India. The about page lists an address in Indiranagar, Bengaluru.",
        hq_city="Bengaluru",
        hq_region="Karnataka",
        founded_year="2023",
        tags="AI;language",
        source_url="https://www.sarvam.ai/about-us",
    ),
    startup(
        id="decentro",
        name="Decentro",
        website="https://decentro.tech/global/about",
        domain="decentro.tech",
        industry="fintech",
        description="Decentro offers payment and reconciliation APIs so brands can launch fintech products without spending months on separate bank integrations. The page lists work hubs in Bangalore, Delhi-NCR, Mumbai, and GIFT City.",
        tags="payments;API",
        source_url="https://decentro.tech/global/about",
    ),
    startup(
        id="whatfix",
        name="Whatfix",
        website="https://www.whatfix.com/about-us",
        domain="whatfix.com",
        industry="saas",
        description="Whatfix is a digital adoption platform that guides people inside enterprise software. The company says it was co-founded in 2014 and that its CEO is based in India.",
        founded_year="2014",
        tags="digital-adoption;saas",
        source_url="https://www.whatfix.com/about-us",
    ),
    startup(
        id="setu",
        name="Setu",
        website="https://setu.co/about",
        domain="setu.co",
        industry="fintech",
        description="Setu builds APIs for account aggregation, KYC, UPI, and Bharat Connect so financial institutions can offer digital services.",
        tags="fintech;API",
        source_url="https://setu.co/about",
    ),
    startup(
        id="hasura",
        name="Hasura",
        website="https://hasura.io/about/",
        domain="hasura.io",
        industry="developer-tools",
        description="Hasura composes a GraphQL API over databases and services so application teams can ship data access faster. The about page says the team has offices in San Francisco and Bangalore.",
        tags="GraphQL;API",
        source_url="https://hasura.io/about/",
    ),
    startup(
        id="yellow-ai",
        name="Yellow.ai",
        website="https://yellow.ai/about-us/",
        domain="yellow.ai",
        industry="ai",
        description="Yellow.ai is an agentic AI platform for customer-service automation. It began in 2016 as Yellow Messenger. The about page lists an office in Koramangala, Bengaluru.",
        hq_city="Bengaluru",
        hq_region="Karnataka",
        founded_year="2016",
        funding_note="Raised $4 million in Series A funding.",
        tags="AI;customer-service",
        source_url="https://yellow.ai/about-us/",
    ),
    startup(
        id="skyroot",
        name="Skyroot",
        website="https://skyroot.in/about",
        domain="skyroot.in",
        industry="software",
        description="Skyroot builds on-demand launch vehicles for small satellites. Its about page says the headquarters and operations nerve center are in Hyderabad, India.",
        hq_city="Hyderabad",
        hq_region="Telangana",
        tags="space;launch",
        source_url="https://skyroot.in/about",
    ),
    startup(
        id="innovaccer",
        name="Innovaccer",
        website="https://www.innovaccer.com/about",
        domain="innovaccer.com",
        industry="healthtech",
        description="Innovaccer works on data flow for healthcare outcomes. The about page labels San Francisco as headquarters and also lists a Bengaluru office.",
        hq_city="San Francisco",
        tags="healthcare;data",
        source_url="https://www.innovaccer.com/about",
    ),
    startup(
        id="phonepe",
        name="PhonePe",
        website="https://www.phonepe.com/about-us",
        domain="phonepe.com",
        industry="fintech",
        description="PhonePe is an India-headquartered digital payments platform. The about page says the business has expanded into insurance, lending, and wealth.",
        tags="payments;UPI",
        source_url="https://www.phonepe.com/about-us",
    ),
    startup(
        id="masai",
        name="Masai",
        website="https://www.masaischool.com/about",
        domain="masaischool.com",
        industry="software",
        description="Masai is a Bengaluru-based career-education company. Its about page says it was founded in June 2019 and runs programs in software and data.",
        hq_city="Bengaluru",
        hq_region="Karnataka",
        founded_year="2019",
        tags="education;software",
        source_url="https://www.masaischool.com/about",
    ),
    startup(
        id="gupshup",
        name="Gupshup",
        website="https://www.gupshup.io/about",
        domain="gupshup.io",
        industry="saas",
        description="Gupshup's about page says the company was born in India and builds conversational messaging, with India listed among its offices.",
        tags="messaging;conversational",
        source_url="https://www.gupshup.io/about",
    ),
    startup(
        id="zerodha",
        name="Zerodha",
        website="https://zerodha.com/about/",
        domain="zerodha.com",
        industry="fintech",
        description="Zerodha's about page says Nithin Kamath bootstrapped and founded the brokerage in 2010. The same page gives a Bengaluru address.",
        hq_city="Bengaluru",
        hq_region="Karnataka",
        founded_year="2010",
        tags="broking;markets",
        source_url="https://zerodha.com/about/",
    ),
    startup(
        id="upstox",
        name="Upstox",
        website="https://www.upstox.com/about/",
        domain="upstox.com",
        industry="fintech",
        description="Upstox's about page introduces its founders and lists a Mumbai address with a support inbox.",
        hq_city="Mumbai",
        hq_region="Maharashtra",
        tags="broking;markets",
        source_url="https://www.upstox.com/about/",
    ),
    startup(
        id="fyers",
        name="FYERS",
        website="https://www.fyers.in/about",
        domain="fyers.in",
        industry="fintech",
        description="FYERS's about page says the company was started because Indian trading platforms were not keeping up, and that its headquarters were set up in Bengaluru.",
        hq_city="Bengaluru",
        hq_region="Karnataka",
        tags="trading;markets",
        source_url="https://www.fyers.in/about",
    ),
    startup(
        id="acko",
        name="ACKO",
        website="https://www.acko.com/about-us",
        domain="acko.com",
        industry="fintech",
        description="ACKO's about page lists its founders and includes the description Bengaluru-based insurtech.",
        hq_city="Bengaluru",
        hq_region="Karnataka",
        tags="insurance;fintech",
        source_url="https://www.acko.com/about-us",
    ),
    startup(
        id="unacademy",
        name="Unacademy",
        website="https://www.unacademy.com/about",
        domain="unacademy.com",
        industry="software",
        description="Unacademy's about page says it is India's largest online learning platform and lists its co-founders under headquarters.",
        tags="education;learning",
        source_url="https://www.unacademy.com/about",
    ),
    startup(
        id="scaler",
        name="Scaler",
        website="https://www.scaler.com/about/",
        domain="scaler.com",
        industry="software",
        description="Scaler's about page says it is an online upskilling platform founded by IIIT Hyderabad alumni Anshuman Singh and Abhimanyu Saxena.",
        tags="education;software",
        source_url="https://www.scaler.com/about/",
    ),
    startup(
        id="enkash",
        name="EnKash",
        website="https://www.enkash.com/about-us",
        domain="enkash.com",
        industry="fintech",
        description="EnKash's about page says Hemant Vishnoi, Naveen Bindal, and Yadvendra Tyagi launched the company in 2018 to replace manual business payments. The page lists Gurgaon among its offices.",
        hq_city="Gurgaon",
        founded_year="2018",
        tags="payments;fintech",
        source_url="https://www.enkash.com/about-us",
    ),
    startup(
        id="zoho",
        name="Zoho",
        website="https://www.zoho.com/aboutus.html",
        domain="zoho.com",
        industry="saas",
        description="Zoho's about page says the company moved to its Estancia campus in Chennai, India, and names Tony Thomas as a co-founder.",
        hq_city="Chennai",
        hq_region="Tamil Nadu",
        tags="saas;software",
        source_url="https://www.zoho.com/aboutus.html",
    ),
    startup(
        id="coverfox",
        name="Coverfox",
        website="https://www.coverfox.com/about",
        domain="coverfox.com",
        industry="fintech",
        description="Coverfox's about page lists its founders and says the corporate office is in Mumbai, with other offices in Bangalore, Lucknow, and Gurgaon.",
        hq_city="Mumbai",
        hq_region="Maharashtra",
        tags="insurance;fintech",
        source_url="https://www.coverfox.com/about",
    ),
]

founders = [
    founder("postman", "abhinav-asthana", "Abhinav Asthana", "CEO and co-founder", "The company page says Abhinav Asthana, CEO and co-founder, built the first tool to simplify API testing.", "https://www.postman.com/company/"),
    founder("postman", "ankit-sobti", "Ankit Sobti", "Co-founder", "The company page says Ankit Sobti is one of the three founders who still lead Postman.", "https://www.postman.com/company/"),
    founder("postman", "abhijit-kane", "Abhijit Kane", "Co-founder", "The company page says Abhijit Kane is one of the three founders who still lead Postman.", "https://www.postman.com/company/"),
    founder("chargebee", "krish-subramanian", "Krish Subramanian", "CEO and Co-founder", "The company page lists Krish Subramanian as CEO and Co-founder.", "https://www.chargebee.com/company/"),
    founder("chargebee", "rajaraman-santhanam", "Rajaraman Santhanam", "CPO and Co-founder", "The company page lists Rajaraman Santhanam as CPO and Co-founder.", "https://www.chargebee.com/company/"),
    founder("chargebee", "saravanan-kp", "Saravanan KP", "CTO and Co-founder", "The company page lists Saravanan KP as CTO and Co-founder.", "https://www.chargebee.com/company/"),
    founder("clevertap", "sunil-thomas", "Sunil Thomas", "Co-founder and CEO", "The about page says Sunil Thomas is Co-founder and CEO and is responsible for strategy.", "https://clevertap.com/about-us/"),
    founder("clevertap", "anand-jain", "Anand Jain", "Co-founder and Chief Marketing Officer", "The about page lists Anand Jain as Co-founder and Chief Marketing Officer.", "https://clevertap.com/about-us/"),
    founder("clevertap", "suresh-kondamudi", "Suresh Kondamudi", "Co-founder and CTO", "The about page lists Suresh Kondamudi as Co-founder and CTO.", "https://clevertap.com/about-us/"),
    founder("practo", "shashank-nd", "Shashank ND", "Founder and CEO", "The leadership page says Shashank co-founded Practo in 2008 with Abhinav Lal and Siddhartha Nihalani.", "https://www.practo.com/company/leadership"),
    founder("practo", "abhinav-lal", "Abhinav Lal", "CTO", "The leadership page says Abhinav looks after product and technology and calls him a hands-on CTO.", "https://www.practo.com/company/leadership"),
    founder("practo", "siddhartha-nihalani", "Siddhartha Nihalani", "Co-founder", "The leadership page calls Siddhartha a co-founder who works on Practo's core business in India.", "https://www.practo.com/company/leadership"),
    founder("sarvam", "vivek-raghavan", "Dr. Vivek Raghavan", "Founder", "The about page says Sarvam was founded by Dr. Vivek Raghavan and Dr. Pratyush Kumar in August 2023.", "https://www.sarvam.ai/about-us"),
    founder("sarvam", "pratyush-kumar", "Dr. Pratyush Kumar", "Founder", "The about page says Dr. Pratyush Kumar has led open-source AI work across Indian languages.", "https://www.sarvam.ai/about-us"),
    founder("decentro", "rohit-taneja", "Rohit Taneja", "Co-Founder and CEO", "The about page calls Rohit Taneja a founding member and Co-Founder and CEO. He graduated from IIT Delhi.", "https://decentro.tech/global/about"),
    founder("decentro", "pratik-daudkhane", "Pratik Daudkhane", "Co-Founder", "The about page lists Pratik Daudkhane as Co-Founder.", "https://decentro.tech/global/about"),
    founder("whatfix", "vara-kumar-namburu", "Vara Kumar Namburu", "Co-founder and Chief Executive Officer", "The about page says Vara Kumar co-founded Whatfix with Khadim Batti in 2014 and is based in India.", "https://www.whatfix.com/about-us"),
    founder("whatfix", "khadim-batti", "Khadim Batti", "Co-founder and Founding Chief Executive Officer", "The about page says Khadim Batti was co-founder and Founding CEO of Whatfix from 2014 to 2026.", "https://www.whatfix.com/about-us"),
    founder("setu", "ramkumar-thirumurthi", "Ramkumar Thirumurthi", "CRO", "The team page lists Ramkumar Thirumurthi as CRO. It does not call him a founder.", "https://setu.co/team"),
    founder("setu", "vijeth-pandit", "Vijeth Pandit", "CPO", "The team page lists Vijeth Pandit as CPO. It does not call him a founder.", "https://setu.co/team"),
    founder("setu", "prashanth-nimmagadda", "Prashanth Nimmagadda", "CTO", "The team page lists Prashanth Nimmagadda as CTO. It does not call him a founder.", "https://setu.co/team"),
    founder("hasura", "tanmai-gopal", "Tanmai Gopal", "Co-founder", "A Hasura blog author note says Tanmai is the co-founder of hasura.io.", "https://hasura.io/blog/"),
    founder("yellow-ai", "raghu-ravinutala", "Raghu Ravinutala", "Chief Executive Officer and Co-founder", "The about page lists Raghu Ravinutala as Chief Executive Officer and Co-founder.", "https://yellow.ai/about-us/"),
    founder("yellow-ai", "jaya-kishore-reddy", "Jaya Kishore Reddy", "Chief Product Officer and Co-founder", "The about page lists Jaya Kishore Reddy as Chief Product Officer and Co-founder.", "https://yellow.ai/about-us/"),
    founder("skyroot", "pawan-kumar-chandana", "Pawan Kumar Chandana", "Co-Founder and CEO", "The about page lists Pawan Kumar Chandana as Co-Founder and CEO on the executive leadership block.", "https://skyroot.in/about"),
    founder("skyroot", "naga-bharath-daka", "Naga Bharath Daka", "Co-founder and CTO", "The executive leadership block lists Naga Bharath Daka as Co-founder and CTO.", "https://skyroot.in/about"),
    founder("innovaccer", "abhinav-shashank", "Abhinav Shashank", "CEO and Co-founder", "The about page signs a letter from Abhinav Shashank, CEO and Co-founder.", "https://www.innovaccer.com/about"),
    founder("innovaccer", "sandeep-gupta", "Sandeep Gupta", "Co-founder and President", "The leadership page lists Sandeep Gupta as Co-founder and President.", "https://innovaccer.com/leadership"),
    founder("phonepe", "sameer-nigam", "Sameer Nigam", "Founder, Whole-time Director and Chief Executive Officer", "The about page lists Sameer Nigam as Founder, Whole-time Director and Chief Executive Officer.", "https://www.phonepe.com/about-us"),
    founder("phonepe", "rahul-chari", "Rahul Chari", "Founder, Whole-time Director and Chief Technology Officer", "The about page lists Rahul Chari as Founder, Whole-time Director and Chief Technology Officer.", "https://www.phonepe.com/about-us"),
    founder("masai", "prateek-shukla", "Prateek Shukla", "Co-founder and CEO", "The about page says Prateek Shukla joined as co-founder in 2019 and is Co-founder and CEO.", "https://www.masaischool.com/about"),
    founder("masai", "nrupul-dev", "Nrupul Dev", "Co-founder, CTO and Head of Data", "The about page says Nrupul Dev joined as co-founder in 2019 and is Co-founder, CTO and Head of Data.", "https://www.masaischool.com/about"),
    founder("masai", "yogesh-bhat", "Yogesh Bhat", "Co-founder and SVP, Partnerships", "The about page says Yogesh Bhat joined as co-founder in 2019 and is Co-founder and SVP, Partnerships.", "https://www.masaischool.com/about"),
    founder("gupshup", "beerud-sheth", "Beerud Sheth", "Co-Founder and Chief Executive Officer", "The about page lists Beerud Sheth as Co-Founder and Chief Executive Officer.", "https://www.gupshup.io/about"),
    founder("zerodha", "nithin-kamath", "Nithin Kamath", "Founder, CEO", "The about page says Nithin bootstrapped and founded Zerodha in 2010.", "https://zerodha.com/about/"),
    founder(
        "upstox",
        "ravi-kumar",
        "Ravi Kumar",
        "Co-founder",
        "The about page introduces Ravi Kumar as a co-founder and says he started trading at 16.",
        "https://www.upstox.com/about/",
        email="support@upstox.com",
        email_type="role",
        confidence="publicly_confirmed",
        verification_status="publicly_confirmed",
        verification_detail="mx_present_not_a_deliverability_proof",
        contact_source_url="https://www.upstox.com/about/",
    ),
    founder("fyers", "tejas-khoday", "Tejas Khoday", "Co-founder and CEO", "The about page lists Tejas Khoday as Co-founder and CEO.", "https://www.fyers.in/about"),
    founder("acko", "varun-dua", "Varun Dua", "Founder", "The about page lists Varun Dua as Founder.", "https://www.acko.com/about-us"),
    founder("acko", "vishwanath-ramarao", "Vishwanath Ramarao", "Co-Founder", "The about page lists Vishwanath Ramarao as Co-Founder.", "https://www.acko.com/about-us"),
    founder("acko", "ruchi-deepak", "Ruchi Deepak", "Founder Emeritus", "The about page lists Ruchi Deepak as Founder Emeritus.", "https://www.acko.com/about-us"),
    founder(
        "unacademy",
        "gaurav-munjal",
        "Gaurav Munjal",
        "Co-Founder and CEO",
        "The about page lists Gaurav Munjal as Co-Founder and CEO.",
        "https://www.unacademy.com/about",
        email="press@unacademy.com",
        email_type="role",
        confidence="publicly_confirmed",
        verification_status="publicly_confirmed",
        verification_detail="mx_present_not_a_deliverability_proof",
        contact_source_url="https://www.unacademy.com/about",
    ),
    founder("unacademy", "roman-saini", "Roman Saini", "Co-Founder", "The about page lists Roman Saini as Co-Founder.", "https://www.unacademy.com/about"),
    founder("unacademy", "hemesh-singh", "Hemesh Singh", "Co-Founder and CTO", "The about page lists Hemesh Singh as Co-Founder and CTO.", "https://www.unacademy.com/about"),
    founder("scaler", "anshuman-singh", "Anshuman Singh", "Founder", "The about page says Scaler was founded by IIIT Hyderabad alumni Anshuman Singh and Abhimanyu Saxena.", "https://www.scaler.com/about/"),
    founder("scaler", "abhimanyu-saxena", "Abhimanyu Saxena", "Co-founder", "The about page says Abhimanyu Saxena joined Scaler as a co-founder.", "https://www.scaler.com/about/"),
    founder("enkash", "hemant-vishnoi", "Hemant Vishnoi", "Co-Founder", "The about page says Hemant Vishnoi, Naveen Bindal, and Yadvendra Tyagi launched EnKash in 2018.", "https://www.enkash.com/about-us"),
    founder("enkash", "naveen-bindal", "Naveen Bindal", "Co-Founder", "The about page lists Naveen Bindal as a co-founder.", "https://www.enkash.com/about-us"),
    founder("enkash", "yadvendra-tyagi", "Yadvendra Tyagi", "Co-Founder", "The about page lists Yadvendra Tyagi as a co-founder.", "https://www.enkash.com/about-us"),
    founder("zoho", "tony-thomas", "Tony Thomas", "Co-founder", "The about page names Tony Thomas as a Zoho Corp. co-founder.", "https://www.zoho.com/aboutus.html"),
    founder("coverfox", "sanjib-jha", "Sanjib Jha", "Founder and Managing Director", "The about page lists Sanjib Jha as Founder and Managing Director.", "https://www.coverfox.com/about"),
    founder("coverfox", "piyush-ranjan", "Piyush Ranjan", "Co-Founder, Executive Director, CTO", "The about page lists Piyush Ranjan as Co-Founder, Executive Director, and CTO.", "https://www.coverfox.com/about"),
]

evidence = []


def add_evidence(entity_type, entity_id, field, url, fact):
    evidence.append(
        {
            "id": f"ev-{entity_type}-{entity_id}-{field}".replace("_", "-")[:80],
            "entity_type": entity_type,
            "entity_id": entity_id,
            "field": field,
            "url": url,
            "fact": fact,
            "collected_on": DATE,
            "confidence": "recorded",
        }
    )


for row in startups:
    add_evidence("startup", row["id"], "website", row["source_url"], row["website"])
    add_evidence("startup", row["id"], "description", row["source_url"], row["description"])
    if row["hq_city"]:
        add_evidence("startup", row["id"], "hq_city", row["source_url"], row["hq_city"])
    if row["founded_year"]:
        add_evidence("startup", row["id"], "founded_year", row["source_url"], row["founded_year"])
    if row["funding_note"]:
        add_evidence("startup", row["id"], "funding_note", row["source_url"], row["funding_note"])

for row in founders:
    add_evidence("founder", row["id"], "name", row["bio_url"], row["name"])
    add_evidence("founder", row["id"], "role", row["bio_url"], row["role"])
    if row["email"]:
        add_evidence(
            "founder",
            row["id"],
            "email",
            row["contact_source_url"] or row["bio_url"],
            row["email"],
        )


def write(name, fields, rows):
    path = DATA / name
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


write("startups.csv", STARTUP_FIELDS, startups)
write("founders.csv", FOUNDER_FIELDS, founders)
write("sources.csv", EVIDENCE_FIELDS, evidence)
print(f"startups={len(startups)} founders={len(founders)} evidence={len(evidence)}")
