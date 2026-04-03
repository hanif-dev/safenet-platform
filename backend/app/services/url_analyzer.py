"""
URL Analysis Service
Checks URLs for phishing/scam indicators using heuristics
"""
import re
import urllib.parse
from typing import Dict, List
from app.services.scam_detector import analyze_text, PHISHING_PATTERNS

SUSPICIOUS_KEYWORDS = [
    "login", "signin", "verify", "account", "secure", "update", "confirm",
    "banking", "wallet", "payment", "invoice", "irs", "tax", "refund",
    "amazon", "paypal", "apple", "microsoft", "google", "yahoo", "rakuten",
    "みずほ", "三菱", "楽天", "ヤフー", "ライン"
]

LEGITIMATE_DOMAINS = {
    "amazon.co.jp", "amazon.com", "google.com", "google.co.jp",
    "yahoo.co.jp", "rakuten.co.jp", "apple.com", "microsoft.com",
    "gov.jp", "go.jp", "nisc.go.jp", "ipa.go.jp",
}

SUSPICIOUS_TLDS = {".xyz", ".top", ".club", ".online", ".site", ".website",
                   ".space", ".icu", ".tk", ".ml", ".ga", ".cf", ".pw"}


def analyze_url(url: str) -> Dict:
    indicators = []
    score = 0.0

    # Normalize
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        parsed = urllib.parse.urlparse(url)
        hostname = parsed.hostname or ""
        path = parsed.path or ""
        full = url.lower()
    except Exception:
        return analyze_text(url)  # fallback to text analysis

    # Check 1: IP address URL
    if re.match(r'^\d{1,3}(\.\d{1,3}){3}$', hostname):
        indicators.append("URL uses IP address instead of domain name")
        score += 0.5

    # Check 2: No HTTPS
    if parsed.scheme == "http":
        indicators.append("URL uses insecure HTTP protocol")
        score += 0.2

    # Check 3: Suspicious TLD
    tld = "." + hostname.split(".")[-1] if "." in hostname else ""
    if tld in SUSPICIOUS_TLDS:
        indicators.append(f"Suspicious TLD: {tld}")
        score += 0.4

    # Check 4: Typosquatting (brand name in subdomain)
    brand_keywords = ["amazon", "paypal", "apple", "google", "microsoft", "rakuten", "yahoo"]
    subdomain_parts = hostname.split(".")
    if len(subdomain_parts) > 2:
        subdomain = ".".join(subdomain_parts[:-2])
        for brand in brand_keywords:
            if brand in subdomain and not hostname.endswith(f"{brand}.com") and not hostname.endswith(f"{brand}.co.jp"):
                indicators.append(f"Brand name '{brand}' used in subdomain (possible typosquatting)")
                score += 0.5

    # Check 5: Legitimate brand in wrong domain
    for brand in brand_keywords:
        if brand in hostname:
            legitimate = any(hostname.endswith(d) for d in LEGITIMATE_DOMAINS)
            if not legitimate:
                indicators.append(f"Impersonating '{brand}' on unofficial domain")
                score += 0.6

    # Check 6: Long subdomain (evasion tactic)
    if len(hostname) > 50:
        indicators.append("Unusually long domain name (evasion tactic)")
        score += 0.3

    # Check 7: Suspicious keywords in URL
    keyword_hits = [kw for kw in SUSPICIOUS_KEYWORDS if kw in full]
    if len(keyword_hits) >= 2:
        indicators.append(f"Multiple suspicious keywords in URL: {', '.join(keyword_hits[:3])}")
        score += 0.3

    # Check 8: URL shortener
    shorteners = ["bit.ly", "tinyurl.com", "goo.gl", "t.co", "ow.ly", "short.io"]
    if any(s in hostname for s in shorteners):
        indicators.append("URL shortener detected — destination unknown")
        score += 0.35

    # Check 9: Multiple hyphens in domain
    domain_main = subdomain_parts[-2] if len(subdomain_parts) >= 2 else hostname
    if domain_main.count("-") >= 2:
        indicators.append("Multiple hyphens in domain name (phishing pattern)")
        score += 0.3

    # Check 10: Numeric in domain
    if re.search(r'\d', domain_main) and len(domain_main) < 20:
        indicators.append("Numbers in domain name (possible fake domain)")
        score += 0.15

    # Determine threat
    score = min(score, 1.0)

    if score >= 0.7:
        threat_level, threat_category = "high", "phishing"
    elif score >= 0.4:
        threat_level, threat_category = "medium", "phishing"
    elif score >= 0.2:
        threat_level, threat_category = "low", "phishing"
    else:
        threat_level, threat_category = "safe", "safe"

    if not indicators:
        indicators.append("No suspicious URL patterns detected")

    from app.services.scam_detector import EXPLANATION_MAP, RECOMMENDATIONS_MAP
    return {
        "threat_category": threat_category,
        "threat_level": threat_level,
        "confidence_score": round(score if score > 0 else 0.02, 3),
        "indicators": indicators[:8],
        "explanation": EXPLANATION_MAP.get(threat_category, "URL analysis complete."),
        "recommendations": RECOMMENDATIONS_MAP.get(threat_category, ["No action required."]),
    }
