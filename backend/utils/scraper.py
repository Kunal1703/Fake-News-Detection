"""
utils/scraper.py — Extract article text from a URL using newspaper3k.

Handles network errors, paywalls (best-effort), and encoding issues gracefully.
Returns a dict with title + body text, or raises a descriptive exception.
"""

import logging
import re
from typing import Optional

logger = logging.getLogger(__name__)


def _is_valid_url(url: str) -> bool:
    """Basic regex check that the string looks like a URL."""
    pattern = re.compile(
        r"^(https?://)?"                   # optional scheme
        r"([\w\-]+\.)+[\w\-]+"             # domain
        r"(/[\w\-._~:/?#\[\]@!$&'()*+,;=%]*)?$",
        re.IGNORECASE,
    )
    return bool(pattern.match(url.strip()))


def scrape_article(url: str) -> dict:
    """
    Download and parse an article from the given URL.

    Args:
        url: The full URL of the news article.

    Returns:
        {
            "title": str,
            "text":  str,   ← full article body
            "url":   str,
        }

    Raises:
        ValueError: If the URL is invalid or no text could be extracted.
        ImportError: If newspaper3k is not installed.
        RuntimeError: For network / parsing failures.
    """
    # ── Validate URL ──────────────────────────────────────────────────────────
    if not url or not isinstance(url, str):
        raise ValueError("URL must be a non-empty string.")

    url = url.strip()
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    if not _is_valid_url(url):
        raise ValueError(f"Invalid URL format: {url!r}")

    # ── Import newspaper3k ────────────────────────────────────────────────────
    try:
        from newspaper import Article, ArticleException
    except ImportError as exc:
        raise ImportError(
            "newspaper3k is not installed. Run: pip install newspaper3k"
        ) from exc

    # ── Download + Parse ──────────────────────────────────────────────────────
    logger.info("Scraping article from: %s", url)
    try:
        article = Article(url, language="en", fetch_images=False)
        article.download()
        article.parse()
    except Exception as exc:
        logger.error("Failed to download/parse article from %s: %s", url, exc)
        raise RuntimeError(
            f"Could not fetch article from {url!r}. "
            "The site may be paywalled, rate-limited, or unavailable."
        ) from exc

    title = (article.title or "").strip()
    text  = (article.text  or "").strip()

    # ── Validate result ───────────────────────────────────────────────────────
    if not text:
        raise ValueError(
            f"No article text could be extracted from {url!r}. "
            "The page may be JavaScript-rendered or behind a paywall."
        )

    combined = f"{title}. {text}" if title else text
    logger.info(
        "Scraped article '%s' — %d characters extracted.",
        title[:60] if title else "(no title)",
        len(combined),
    )

    return {
        "title": title,
        "text":  combined,
        "url":   url,
    }


def scrape_safe(url: str) -> Optional[dict]:
    """
    Wrapper around scrape_article that returns None instead of raising.
    Useful when you want to handle errors upstream without try/except.

    Returns:
        Scraped dict on success, None on any failure.
    """
    try:
        return scrape_article(url)
    except Exception as exc:
        logger.warning("scrape_safe failed for %s: %s", url, exc)
        return None
