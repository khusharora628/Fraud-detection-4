"""
Risk Scoring Engine — Heuristic-based fake profile detection.
Analyzes multiple profile features and produces a composite risk score.
"""

import re
import math
from datetime import datetime, timezone

# Suspicious bio keywords
SUSPICIOUS_KEYWORDS = [
    "buy followers", "dm for promo", "get rich", "make money fast",
    "click link", "free followers", "follow back", "f4f", "l4l",
    "link in bio", "crypto", "forex", "binary options", "invest now",
    "guaranteed returns", "passive income", "work from home",
    "limited offer", "act now", "dm me", "collab", "shoutout for shoutout",
    "s4s", "gain followers", "follow train", "18+", "onlyfans",
    "cashapp", "venmo", "paypal me", "send money", "giveaway",
    "won a prize", "congratulations you", "claim your", "verify your account"
]

GENERIC_USERNAMES_PATTERNS = [
    r"^user\d{4,}$",
    r"^[a-z]{2,4}\d{6,}$",
    r"^\w+_\d{5,}$",
    r"^temp\w+$",
    r"^test\w+\d+$",
    r"^bot_?\w*$",
]


def analyze_account_age_activity(account_age_days: int, total_posts: int, followers: int) -> dict:
    """Flags new accounts with disproportionately high activity."""
    score = 0
    reasons = []

    if account_age_days <= 0:
        account_age_days = 1

    posts_per_day = total_posts / account_age_days
    followers_per_day = followers / account_age_days

    if account_age_days < 30:
        if posts_per_day > 5:
            score += 30
            reasons.append("New account with extremely high posting rate")
        elif posts_per_day > 2:
            score += 15
            reasons.append("New account with high posting rate")

        if followers_per_day > 50:
            score += 25
            reasons.append("Suspicious follower growth rate for new account")
        elif followers_per_day > 20:
            score += 15
            reasons.append("Rapid follower growth for account age")
    elif account_age_days < 90:
        if posts_per_day > 10:
            score += 15
            reasons.append("Unusually high posting frequency")
        if followers_per_day > 30:
            score += 15
            reasons.append("Rapid follower accumulation")
    else:
        if posts_per_day > 15:
            score += 10
            reasons.append("Abnormally high posting frequency")

    return {"score": min(score, 35), "reasons": reasons, "details": {
        "posts_per_day": round(posts_per_day, 2),
        "followers_per_day": round(followers_per_day, 2),
        "account_age_days": account_age_days
    }}


def analyze_follower_following_ratio(followers: int, following: int) -> dict:
    """Detects anomalous follower/following ratios."""
    score = 0
    reasons = []

    if following == 0:
        following = 1

    ratio = followers / following

    if followers < 10 and following > 500:
        score += 25
        reasons.append("Very low followers with mass following behavior")
    elif followers < 50 and following > 2000:
        score += 30
        reasons.append("Extreme mass following with minimal followers")
    elif ratio < 0.01 and following > 100:
        score += 20
        reasons.append("Follower/following ratio extremely low")
    elif ratio > 100 and followers > 10000:
        # Could be a real celebrity, lower risk
        score += 5
        reasons.append("Unusually high follower ratio — verify if public figure")
    elif following > 5000 and ratio < 0.1:
        score += 20
        reasons.append("Mass following pattern detected")

    if following > 7500:
        score += 10
        reasons.append("Following count exceeds normal thresholds")

    return {"score": min(score, 30), "reasons": reasons, "details": {
        "ratio": round(ratio, 4),
        "followers": followers,
        "following": following
    }}


def analyze_profile_completeness(username: str, bio: str, profile_picture: str,
                                  website: str = "", location: str = "") -> dict:
    """Scores profile completeness — incomplete profiles are suspicious."""
    score = 0
    reasons = []
    fields_present = 0
    total_fields = 5

    if username and len(username) > 2:
        fields_present += 1
    if bio and len(bio.strip()) > 10:
        fields_present += 1
    else:
        score += 8
        reasons.append("Bio is missing or very short")
    if profile_picture and profile_picture.lower() not in ["none", "default", "", "null"]:
        fields_present += 1
    else:
        score += 12
        reasons.append("No profile picture or using default avatar")
    if website and len(website.strip()) > 5:
        fields_present += 1
    if location and len(location.strip()) > 2:
        fields_present += 1

    completeness = fields_present / total_fields
    if completeness < 0.4:
        score += 15
        reasons.append("Profile is mostly incomplete")
    elif completeness < 0.6:
        score += 8
        reasons.append("Profile has several missing fields")

    # Check for generic username patterns
    for pattern in GENERIC_USERNAMES_PATTERNS:
        if re.match(pattern, username.lower()):
            score += 10
            reasons.append("Username matches auto-generated pattern")
            break

    return {"score": min(score, 25), "reasons": reasons, "details": {
        "completeness_pct": round(completeness * 100, 1),
        "fields_present": fields_present,
        "total_fields": total_fields
    }}


def analyze_posting_frequency(total_posts: int, account_age_days: int,
                               avg_posts_per_week: float = 0) -> dict:
    """Detects irregular posting patterns."""
    score = 0
    reasons = []

    if account_age_days <= 0:
        account_age_days = 1

    posts_per_day = total_posts / account_age_days

    if total_posts == 0 and account_age_days > 30:
        score += 15
        reasons.append("Account has no posts despite being active for 30+ days")
    elif posts_per_day > 20:
        score += 20
        reasons.append("Posting frequency suggests automated behavior")
    elif posts_per_day > 10:
        score += 12
        reasons.append("Above-average posting frequency")

    if avg_posts_per_week > 0:
        expected_daily = avg_posts_per_week / 7
        if posts_per_day > 0 and expected_daily > 0:
            variance = abs(posts_per_day - expected_daily) / expected_daily
            if variance > 3:
                score += 10
                reasons.append("Highly irregular posting pattern")

    return {"score": min(score, 25), "reasons": reasons, "details": {
        "posts_per_day": round(posts_per_day, 2),
        "total_posts": total_posts
    }}


def analyze_bio_keywords(bio: str) -> dict:
    """Scans bio text for suspicious/spam keywords."""
    score = 0
    reasons = []
    found_keywords = []

    if not bio:
        return {"score": 0, "reasons": [], "details": {"found_keywords": []}}

    bio_lower = bio.lower()

    for keyword in SUSPICIOUS_KEYWORDS:
        if keyword in bio_lower:
            found_keywords.append(keyword)

    if len(found_keywords) >= 3:
        score += 25
        reasons.append(f"Bio contains {len(found_keywords)} suspicious keywords")
    elif len(found_keywords) >= 2:
        score += 18
        reasons.append(f"Bio contains suspicious keywords: {', '.join(found_keywords[:3])}")
    elif len(found_keywords) == 1:
        score += 10
        reasons.append(f"Bio contains suspicious keyword: {found_keywords[0]}")

    # Check for excessive emojis/special chars
    emoji_count = len(re.findall(r'[^\w\s,.\'-]', bio))
    if emoji_count > 10:
        score += 8
        reasons.append("Bio contains excessive special characters/emojis")

    # Check for all caps
    if len(bio) > 20 and bio.upper() == bio:
        score += 5
        reasons.append("Bio is entirely in uppercase")

    return {"score": min(score, 25), "reasons": reasons, "details": {
        "found_keywords": found_keywords,
        "keyword_count": len(found_keywords)
    }}


def analyze_profile_picture(profile_picture: str, is_default: bool = False) -> dict:
    """Flags generic/stock/missing profile pictures."""
    score = 0
    reasons = []

    if not profile_picture or profile_picture.lower() in ["none", "default", "", "null"]:
        score += 15
        reasons.append("No profile picture set")
        is_default = True
    elif is_default:
        score += 12
        reasons.append("Using default/stock profile picture")

    return {"score": min(score, 15), "reasons": reasons, "details": {
        "has_picture": bool(profile_picture and profile_picture.lower() not in ["none", "default", "", "null"]),
        "is_default": is_default
    }}


def analyze_engagement_rate(followers: int, avg_likes: float = 0,
                             avg_comments: float = 0) -> dict:
    """Detects engagement rate anomalies."""
    score = 0
    reasons = []

    if followers == 0:
        return {"score": 0, "reasons": [], "details": {"engagement_rate": 0}}

    engagement_rate = ((avg_likes + avg_comments) / followers) * 100

    if followers > 10000 and engagement_rate < 0.5:
        score += 20
        reasons.append("Very low engagement rate suggests fake/bought followers")
    elif followers > 1000 and engagement_rate < 1:
        score += 12
        reasons.append("Below average engagement rate for follower count")
    elif engagement_rate > 50:
        score += 10
        reasons.append("Unusually high engagement rate — possible manipulation")

    return {"score": min(score, 20), "reasons": reasons, "details": {
        "engagement_rate": round(engagement_rate, 2),
        "avg_likes": avg_likes,
        "avg_comments": avg_comments
    }}


def calculate_risk_score(profile: dict) -> dict:
    """
    Main scoring function. Takes a profile dict and returns a comprehensive risk analysis.
    """
    username = profile.get("username", "")
    bio = profile.get("bio", "")
    followers = profile.get("followers", 0)
    following = profile.get("following", 0)
    account_age_days = profile.get("account_age_days", 1)
    total_posts = profile.get("total_posts", 0)
    profile_picture = profile.get("profile_picture", "")
    is_default_picture = profile.get("is_default_picture", False)
    avg_likes = profile.get("avg_likes", 0)
    avg_comments = profile.get("avg_comments", 0)
    website = profile.get("website", "")
    location = profile.get("location", "")
    avg_posts_per_week = profile.get("avg_posts_per_week", 0)

    # Run all analyzers
    age_activity = analyze_account_age_activity(account_age_days, total_posts, followers)
    follower_ratio = analyze_follower_following_ratio(followers, following)
    completeness = analyze_profile_completeness(username, bio, profile_picture, website, location)
    posting = analyze_posting_frequency(total_posts, account_age_days, avg_posts_per_week)
    bio_analysis = analyze_bio_keywords(bio)
    picture = analyze_profile_picture(profile_picture, is_default_picture)
    engagement = analyze_engagement_rate(followers, avg_likes, avg_comments)

    # Weighted composite score
    weights = {
        "account_age_activity": 0.18,
        "follower_following_ratio": 0.17,
        "profile_completeness": 0.13,
        "posting_frequency": 0.13,
        "bio_keywords": 0.15,
        "profile_picture": 0.10,
        "engagement_rate": 0.14
    }

    raw_scores = {
        "account_age_activity": age_activity["score"],
        "follower_following_ratio": follower_ratio["score"],
        "profile_completeness": completeness["score"],
        "posting_frequency": posting["score"],
        "bio_keywords": bio_analysis["score"],
        "profile_picture": picture["score"],
        "engagement_rate": engagement["score"]
    }

    # Normalize each factor to 0-100 scale based on their max possible scores
    max_scores = {
        "account_age_activity": 35,
        "follower_following_ratio": 30,
        "profile_completeness": 25,
        "posting_frequency": 25,
        "bio_keywords": 25,
        "profile_picture": 15,
        "engagement_rate": 20
    }

    normalized = {}
    for key in raw_scores:
        normalized[key] = min((raw_scores[key] / max_scores[key]) * 100, 100)

    # Weighted average
    risk_score = sum(normalized[k] * weights[k] for k in weights)
    risk_score = min(round(risk_score, 1), 100)

    # Determine risk level
    if risk_score >= 70:
        risk_level = "high"
    elif risk_score >= 40:
        risk_level = "medium"
    else:
        risk_level = "low"

    # Collect all flagged reasons
    all_reasons = []
    for analysis in [age_activity, follower_ratio, completeness, posting, bio_analysis, picture, engagement]:
        all_reasons.extend(analysis["reasons"])

    # Confidence is higher when more factors agree
    factors_flagged = sum(1 for s in raw_scores.values() if s > 0)
    confidence = min(50 + (factors_flagged * 8), 98)

    # Build factor breakdown for UI progress bars
    factor_breakdown = {
        "account_age_activity": {
            "label": "Account Age vs Activity",
            "score": round(normalized["account_age_activity"], 1),
            "weight": weights["account_age_activity"],
            "details": age_activity["details"]
        },
        "follower_following_ratio": {
            "label": "Follower/Following Ratio",
            "score": round(normalized["follower_following_ratio"], 1),
            "weight": weights["follower_following_ratio"],
            "details": follower_ratio["details"]
        },
        "profile_completeness": {
            "label": "Profile Completeness",
            "score": round(normalized["profile_completeness"], 1),
            "weight": weights["profile_completeness"],
            "details": completeness["details"]
        },
        "posting_frequency": {
            "label": "Posting Frequency",
            "score": round(normalized["posting_frequency"], 1),
            "weight": weights["posting_frequency"],
            "details": posting["details"]
        },
        "bio_keywords": {
            "label": "Bio Keyword Analysis",
            "score": round(normalized["bio_keywords"], 1),
            "weight": weights["bio_keywords"],
            "details": bio_analysis["details"]
        },
        "profile_picture": {
            "label": "Profile Picture Analysis",
            "score": round(normalized["profile_picture"], 1),
            "weight": weights["profile_picture"],
            "details": picture["details"]
        },
        "engagement_rate": {
            "label": "Engagement Rate",
            "score": round(normalized["engagement_rate"], 1),
            "weight": weights["engagement_rate"],
            "details": engagement["details"]
        }
    }

    # AI-generated summary
    summary = _generate_summary(username, risk_score, risk_level, all_reasons, factor_breakdown)

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "confidence": confidence,
        "flagged_reasons": all_reasons,
        "factor_breakdown": factor_breakdown,
        "summary": summary
    }


def _generate_summary(username: str, risk_score: float, risk_level: str,
                       reasons: list, factors: dict) -> str:
    """Generate a human-readable AI summary for the profile."""
    if risk_level == "high":
        opener = f"⚠️ The profile @{username} shows strong indicators of being fake or malicious."
    elif risk_level == "medium":
        opener = f"⚡ The profile @{username} has several characteristics that warrant further investigation."
    else:
        opener = f"✅ The profile @{username} appears to be largely authentic based on our analysis."

    top_factors = sorted(factors.items(), key=lambda x: x[1]["score"], reverse=True)[:3]
    factor_text = ""
    for key, val in top_factors:
        if val["score"] > 0:
            factor_text += f"\n• {val['label']}: {val['score']}% risk contribution"

    reason_text = ""
    if reasons:
        reason_text = "\n\nKey findings:\n" + "\n".join(f"- {r}" for r in reasons[:5])

    return f"{opener}\n\nOverall Risk Score: {risk_score}/100 ({risk_level.upper()})\n\nTop contributing factors:{factor_text}{reason_text}"
