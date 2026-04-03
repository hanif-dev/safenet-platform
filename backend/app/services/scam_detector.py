"""
SafeNet Japan - Scam & Threat Detection Service
Multi-layer detection: Rule-based + ML (TF-IDF + Logistic Regression)
Supports: English and Japanese text
Categories: Scam, Phishing, Money Laundering, Radicalization, Malware, Fraud
"""
import re
import json
import numpy as np
from typing import Tuple, List, Dict
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# ─────────────────────────────────────────
# THREAT INDICATOR PATTERNS
# ─────────────────────────────────────────

SCAM_PATTERNS = {
    "urgency": [
        r"urgent(?:ly)?", r"immediately", r"expire[sd]?", r"24\s*hour",
        r"limited\s*time", r"act\s*now", r"緊急", r"至急", r"今すぐ", r"期限"
    ],
    "prize_money": [
        r"won\s+(?:a\s+)?(?:prize|lottery|million)", r"congratulations.*(?:winner|selected)",
        r"free\s+(?:gift|iphone|money|cash)", r"当選", r"懸賞", r"プレゼント当選",
        r"百万円", r"無料", r"キャッシュバック"
    ],
    "wire_transfer": [
        r"wire\s+transfer", r"western\s+union", r"moneygram", r"bitcoin.*send",
        r"crypto.*wallet", r"bank\s+account.*transfer", r"振り込み", r"送金",
        r"口座番号", r"振込先", r"仮想通貨"
    ],
    "impersonation_japan": [
        r"オレオレ", r"息子.{0,10}(?:事故|逮捕|借金)", r"警察.*(?:捜査|逮捕)",
        r"税務署.*未払い", r"NHK.*未払い", r"amazon.*不正", r"楽天.*不正アクセス",
        r"三菱UFJ.*(?:停止|確認)", r"みずほ.*(?:停止|確認)"
    ],
    "credential_harvest": [
        r"verify\s+your\s+(?:account|password|identity)", r"click\s+here\s+to\s+confirm",
        r"account\s+(?:suspended|locked|compromised)", r"update\s+payment",
        r"パスワード.*確認", r"アカウント.*停止", r"ログイン.*確認"
    ],
}

PHISHING_PATTERNS = {
    "fake_domains": [
        r"amaz[o0]n\.", r"paypa[l1]\.", r"app[l1]e-", r"micros[o0]ft-support",
        r"g[o0][o0]gle-", r"rakuten-", r"yahoo-jp\.", r"line-verify",
        r"-login\.", r"secure-login", r"-account-verify"
    ],
    "suspicious_tld": [
        r"\.(xyz|top|club|online|site|website|space|icu|tk|ml|ga|cf)\b"
    ],
    "ip_url": [
        r"https?://\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}"
    ],
    "url_shortener": [
        r"bit\.ly/", r"tinyurl\.com/", r"goo\.gl/", r"t\.co/", r"short\.io/"
    ],
}

MONEY_LAUNDERING_PATTERNS = {
    "layering": [
        r"shell\s+company", r"offshore\s+account", r"tax\s+haven",
        r"anonymous.*transaction", r"no\s+questions.*asked",
        r"clean.*money", r"untraceable", r"ペーパーカンパニー", r"タックスヘイブン"
    ],
    "structuring": [
        r"\$9[,.]?[0-9]{3}", r"just\s+under\s+\$10[,\s]?000",
        r"multiple.*small.*transaction", r"split.*payment"
    ],
    "crypto_laundering": [
        r"tumbl(?:er|ing)", r"mixer.*bitcoin", r"privacy\s+coin",
        r"monero.*transaction", r"untraceable.*crypto"
    ],
}

RADICALIZATION_PATTERNS = {
    "extremist_ideology": [
        r"jihad(?!\s+of\s+self)", r"infidel.*kill", r"destroy.*(?:country|government|system)",
        r"martyr.*attack", r"holy\s+war.*violence",
        r"ジハード", r"テロ.*支援", r"過激派", r"聖戦"
    ],
    "recruitment": [
        r"join\s+(?:us|our\s+cause|the\s+movement)", r"brothers.*fight",
        r"your\s+duty.*fight", r"sacrifice.*(?:life|country)",
    ],
    "hate_speech": [
        r"(?:all|every)\s+\w+\s+should\s+(?:die|be\s+killed)",
        r"(?:race|ethnicity)\s+is\s+(?:inferior|superior|enemy)",
    ],
}

MALWARE_PATTERNS = {
    "suspicious_files": [
        r"\.exe\b", r"\.bat\b", r"\.vbs\b", r"\.ps1\b",
        r"download.*(?:crack|keygen|patch)", r"free.*software.*download"
    ],
    "social_engineering": [
        r"your\s+computer\s+(?:has\s+)?(?:virus|malware|infected)",
        r"call\s+(?:microsoft|apple|google)\s+support.*\d{10}",
        r"technical\s+support.*urgent", r"ウイルス.*感染", r"サポート.*電話"
    ],
}

ALL_PATTERNS = {
    "scam": SCAM_PATTERNS,
    "phishing": PHISHING_PATTERNS,
    "money_laundering": MONEY_LAUNDERING_PATTERNS,
    "radicalization": RADICALIZATION_PATTERNS,
    "malware": MALWARE_PATTERNS,
}

# ─────────────────────────────────────────
# TRAINING DATA FOR ML MODEL
# ─────────────────────────────────────────

TRAINING_DATA = [
    # scam samples
    ("URGENT: You have won $1,000,000! Click now to claim your prize!", "scam"),
    ("オレオレ詐欺: 息子です、事故を起こしました。すぐに100万円振り込んでください", "scam"),
    ("Your Amazon account has been suspended. Verify immediately: fake-amazon.xyz", "phishing"),
    ("Congratulations! Your account will expire in 24 hours. Act now!", "scam"),
    ("Dear customer, your PayPal account is locked. Click here: paypa1-secure.tk", "phishing"),
    ("至急！Amazonアカウントが不正アクセスされました。確認してください。", "phishing"),
    ("Wire $500 to this account and we'll double your money. No questions asked.", "fraud"),
    ("Send Bitcoin to this wallet. It's 100% untraceable and anonymous.", "money_laundering"),
    ("Join us brothers, it is your duty to fight the infidels. Holy war!", "radicalization"),
    ("Your PC is infected with virus! Call Microsoft Support: 1-800-fake-num", "malware"),
    ("税務署からのお知らせ: 未払い税金があります。至急口座番号を教えてください", "scam"),
    ("Free iPhone giveaway! Limited time! Enter your bank details to confirm.", "scam"),
    ("Click the link to verify your rakuten-account-verify.online account now", "phishing"),
    ("We offer offshore accounts in tax havens with complete anonymity for transactions", "money_laundering"),
    ("Download free cracked software: virus-installer.exe - No questions asked", "malware"),
    ("Your package is held. Pay fee now: http://192.168.1.1/japan-post-fake", "phishing"),
    ("警察から: あなたは逮捕されます。今すぐ10万円をコンビニで購入してください", "scam"),
    ("Multiple small transactions of $9,500 to avoid detection and reporting", "money_laundering"),
    # safe samples
    ("Meeting scheduled for tomorrow at 3pm. Please bring the report.", "safe"),
    ("Thank you for your order. Your package will arrive in 3-5 business days.", "safe"),
    ("Hello! How are you doing? Let's catch up over coffee this weekend.", "safe"),
    ("Your subscription renews on the 15th. No action needed.", "safe"),
    ("Invoice #1234 attached. Payment due net 30. Thank you for your business.", "safe"),
    ("会議は明日午後3時からです。レポートを持参してください。", "safe"),
    ("ご注文ありがとうございます。3〜5営業日以内に商品が届きます。", "safe"),
    ("Python tutorial: how to use list comprehensions effectively in your code", "safe"),
    ("The weather forecast shows rain tomorrow. Remember to bring an umbrella.", "safe"),
    ("Your annual performance review is scheduled. Please prepare self-assessment.", "safe"),
]

# ─────────────────────────────────────────
# ML MODEL
# ─────────────────────────────────────────

def build_ml_model():
    texts = [t for t, _ in TRAINING_DATA]
    labels = [l for _, l in TRAINING_DATA]
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            analyzer="char_wb", ngram_range=(2, 4),
            max_features=5000, min_df=1
        )),
        ("clf", LogisticRegression(max_iter=1000, multi_class="multinomial", C=1.0))
    ])
    pipeline.fit(texts, labels)
    return pipeline

_ml_model = None

def get_ml_model():
    global _ml_model
    if _ml_model is None:
        _ml_model = build_ml_model()
    return _ml_model

# ─────────────────────────────────────────
# DETECTION ENGINE
# ─────────────────────────────────────────

THREAT_LEVEL_MAP = {
    "safe": ("safe", 0),
    "scam": ("high", 3),
    "phishing": ("high", 3),
    "money_laundering": ("critical", 4),
    "radicalization": ("critical", 4),
    "malware": ("high", 3),
    "fraud": ("medium", 2),
}

EXPLANATION_MAP = {
    "safe": "No significant threat indicators detected. Content appears benign.",
    "scam": "Content contains multiple scam indicators such as urgency triggers, prize/lottery claims, or wire transfer requests.",
    "phishing": "Content contains phishing indicators such as fake domain names, credential harvesting attempts, or suspicious URLs.",
    "money_laundering": "Content contains money laundering indicators such as anonymization requests, offshore account mentions, or structuring patterns.",
    "radicalization": "Content contains extremist or radicalization indicators. This has been flagged for review.",
    "malware": "Content contains malware distribution or social engineering patterns for technical support scams.",
    "fraud": "Content contains fraud indicators including deceptive financial offers or impersonation attempts.",
}

RECOMMENDATIONS_MAP = {
    "safe": ["No action required.", "Continue normal operations."],
    "scam": [
        "Do NOT transfer any money or provide personal information.",
        "Report to Japan Consumer Affairs Agency (消費者庁): 188",
        "Block the sender and report as spam.",
        "Share with trusted family members especially elderly relatives.",
    ],
    "phishing": [
        "Do NOT click any links in this message.",
        "Report to NISC (National center of Incident readiness): https://www.nisc.go.jp",
        "Report to Japan Cybercrime Control Center (JC3): https://www.jc3.or.jp",
        "Change passwords if you already clicked the link.",
        "Enable two-factor authentication on all accounts.",
    ],
    "money_laundering": [
        "Report to Financial Intelligence Center of Japan (JAFIC).",
        "Contact your financial institution's compliance department.",
        "File Suspicious Transaction Report (STR) as required by law.",
    ],
    "radicalization": [
        "Report to police (110) or Counter-Terrorism Intelligence Center.",
        "Do NOT engage with or share this content.",
        "Contact: National Police Agency cybercrime hotline.",
    ],
    "malware": [
        "Do NOT download or execute any files from this source.",
        "Run a full antivirus scan if you already interacted.",
        "Report to IPA (Information-technology Promotion Agency): https://www.ipa.go.jp",
    ],
    "fraud": [
        "Do NOT provide financial information.",
        "Report to local police and National Police Agency.",
        "Contact Japan Consumer Affairs Agency: 188",
    ],
}


def check_rule_patterns(text: str) -> Dict[str, List[str]]:
    """Run all rule-based patterns and return matched indicators per category."""
    text_lower = text.lower()
    matches = {}
    for category, pattern_groups in ALL_PATTERNS.items():
        category_matches = []
        for group_name, patterns in pattern_groups.items():
            for pattern in patterns:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    category_matches.append(f"{group_name}: matched pattern '{pattern[:30]}'")
        if category_matches:
            matches[category] = category_matches
    return matches


def analyze_text(text: str) -> dict:
    """Main analysis function combining ML + rules."""
    model = get_ml_model()

    # ML prediction
    ml_proba = model.predict_proba([text])[0]
    ml_classes = model.classes_
    ml_pred = ml_classes[np.argmax(ml_proba)]
    ml_confidence = float(np.max(ml_proba))

    # Rule-based
    rule_matches = check_rule_patterns(text)

    # Combine: rules boost confidence
    final_category = ml_pred
    final_confidence = ml_confidence

    if rule_matches:
        # Pick highest-threat category from rules
        threat_scores = {cat: len(matches) for cat, matches in rule_matches.items()}
        rule_category = max(threat_scores, key=threat_scores.get)
        rule_confidence = min(0.95, 0.5 + threat_scores[rule_category] * 0.1)

        # If rules strongly suggest a threat, override ML for safe prediction
        if ml_pred == "safe" and rule_matches:
            final_category = rule_category
            final_confidence = rule_confidence
        elif rule_category in THREAT_LEVEL_MAP and THREAT_LEVEL_MAP.get(rule_category, ("", 0))[1] >= THREAT_LEVEL_MAP.get(ml_pred, ("", 0))[1]:
            final_category = rule_category
            final_confidence = max(ml_confidence, rule_confidence)

    threat_level = THREAT_LEVEL_MAP.get(final_category, ("medium", 2))[0]

    # Collect all indicators
    indicators = []
    for cat, matches in rule_matches.items():
        indicators.extend(matches[:3])  # limit per category
    if not indicators and final_category != "safe":
        indicators.append(f"ML model detected: {final_category} pattern (confidence: {final_confidence:.0%})")

    return {
        "threat_category": final_category,
        "threat_level": threat_level,
        "confidence_score": round(final_confidence, 3),
        "indicators": indicators[:8],  # max 8 indicators
        "explanation": EXPLANATION_MAP.get(final_category, "Unknown threat type detected."),
        "recommendations": RECOMMENDATIONS_MAP.get(final_category, ["Please review manually."]),
    }
