"""
utils/preprocess.py — Text cleaning and feature extraction pipeline.

Steps:
    1. Lowercase
    2. Remove HTML tags
    3. Remove URLs
    4. Remove punctuation / special characters
    5. Tokenize
    6. Remove stopwords
    7. Lemmatize (NLTK WordNetLemmatizer)
    8. Rejoin to a clean string
"""

import re
import string
import logging

import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize

logger = logging.getLogger(__name__)

# ─── Built-in stopword fallback (used when NLTK can't download) ───────────────
_BUILTIN_STOPWORDS = {
    "i","me","my","myself","we","our","ours","ourselves","you","your","yours",
    "yourself","yourselves","he","him","his","himself","she","her","hers",
    "herself","it","its","itself","they","them","their","theirs","themselves",
    "what","which","who","whom","this","that","these","those","am","is","are",
    "was","were","be","been","being","have","has","had","having","do","does",
    "did","doing","a","an","the","and","but","if","or","because","as","until",
    "while","of","at","by","for","with","about","against","between","into",
    "through","during","before","after","above","below","to","from","up","down",
    "in","out","on","off","over","under","again","further","then","once","here",
    "there","when","where","why","how","all","both","each","few","more","most",
    "other","some","such","no","nor","not","only","own","same","so","than","too",
    "very","s","t","can","will","just","don","should","now","d","ll","m","o",
    "re","ve","y","ain","aren","couldn","didn","doesn","hadn","hasn","haven",
    "isn","ma","mightn","mustn","needn","shan","shouldn","wasn","weren","won",
    "wouldn","any","every","its",
}

# ─── Download NLTK data (safe to call multiple times) ─────────────────────────
def _download_nltk_resources():
    resources = [
        ("tokenizers/punkt",          "punkt"),
        ("corpora/stopwords",         "stopwords"),
        ("corpora/wordnet",           "wordnet"),
        ("corpora/omw-1.4",   "omw-1.4"),
    ]
    for path, name in resources:
        try:
            nltk.data.find(path)
        except LookupError:
            try:
                logger.info("Downloading NLTK resource: %s", name)
                nltk.download(name, quiet=True)
            except Exception:
                logger.warning("Could not download NLTK resource '%s'. Will use fallback.", name)

_download_nltk_resources()

# ─── Module-level singletons (avoid re-creating on every call) ────────────────
_lemmatizer = WordNetLemmatizer()

try:
    _stop_words = set(stopwords.words("english"))
except LookupError:
    logger.warning("NLTK stopwords unavailable — using built-in fallback list.")
    _stop_words = _BUILTIN_STOPWORDS

# Extra domain noise words that add no signal for fake-news detection
_EXTRA_NOISE = {
    "said", "say", "says", "told", "report", "reported", "according",
    "also", "would", "could", "one", "two", "three", "new", "year",
    "time", "last", "first", "like", "just", "get", "make", "know",
    "people", "way", "day", "thing", "even", "back", "good", "may",
    "still", "use", "used", "many", "want", "look", "give", "most",
}
_STOP_WORDS_EXTENDED = _stop_words | _EXTRA_NOISE


# ─── Individual cleaning helpers ──────────────────────────────────────────────

def remove_html_tags(text: str) -> str:
    """Strip all HTML / XML tags."""
    return re.sub(r"<[^>]+>", " ", text)


def remove_urls(text: str) -> str:
    """Remove http(s) URLs and www.* patterns."""
    text = re.sub(r"https?://\S+", " ", text)
    text = re.sub(r"www\.\S+",     " ", text)
    return text


def remove_punctuation(text: str) -> str:
    """Replace punctuation with spaces (keeps words intact)."""
    return text.translate(str.maketrans(string.punctuation, " " * len(string.punctuation)))


def remove_extra_whitespace(text: str) -> str:
    """Collapse multiple spaces / newlines into a single space."""
    return re.sub(r"\s+", " ", text).strip()


def remove_numbers(text: str) -> str:
    """Remove standalone numbers (keep words like '9/11' → already handled by punct removal)."""
    return re.sub(r"\b\d+\b", " ", text)


# ─── Main preprocessing function ──────────────────────────────────────────────

def clean_text(text: str) -> str:
    """
    Full preprocessing pipeline.

    Args:
        text: Raw article text (may contain HTML, URLs, etc.)

    Returns:
        Clean, lemmatized string ready for TF-IDF vectorization.
    """
    if not text or not isinstance(text, str):
        return ""

    # 1. Lowercase
    text = text.lower()

    # 2. Remove HTML
    text = remove_html_tags(text)

    # 3. Remove URLs
    text = remove_urls(text)

    # 4. Remove punctuation
    text = remove_punctuation(text)

    # 5. Remove standalone numbers
    text = remove_numbers(text)

    # 6. Collapse whitespace
    text = remove_extra_whitespace(text)

    # 7. Tokenize
    try:
        tokens = word_tokenize(text)
    except Exception:
        tokens = text.split()

    # 8. Remove stopwords + short tokens (< 3 chars add mostly noise)
    tokens = [
        t for t in tokens
        if t not in _STOP_WORDS_EXTENDED and len(t) >= 3
    ]

    # 9. Lemmatize
    try:
        tokens = [_lemmatizer.lemmatize(t) for t in tokens]
    except Exception:
        pass  # wordnet unavailable — skip lemmatization

    return " ".join(tokens)


def preprocess_batch(texts: list[str]) -> list[str]:
    """
    Clean a list of texts.  Useful during training / batch evaluation.

    Args:
        texts: List of raw strings.

    Returns:
        List of cleaned strings.
    """
    return [clean_text(t) for t in texts]
