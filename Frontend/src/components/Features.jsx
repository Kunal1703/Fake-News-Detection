import { useEffect, useRef } from "react";
import "./Features.css";

const FEATURES = [
  { icon: "🔬", title: "Multi-model Ensemble", desc: "Combines Logistic Regression, Random Forest, and fine-tuned BERT to vote on every prediction, reducing single-model bias.", tag: "scikit-learn + transformers", color: "cyan" },
  { icon: "🧠", title: "BERT Embeddings",      desc: "Context-aware sentence embeddings that understand semantic nuance, satire, and misleading framing in text.", tag: "bert-base-uncased", color: "purple" },
  { icon: "📊", title: "SHAP Explainability",  desc: "Every verdict comes with a ranked list of influential keywords, so you understand exactly why the model decided.", tag: "SHAP + LIME", color: "orange" },
  { icon: "⚡", title: "Real-time Analysis",   desc: "FastAPI backend with model caching delivers predictions in under 150ms. Paste text or drop a URL — results are instant.", tag: "FastAPI + uvicorn", color: "green" },
  { icon: "🌐", title: "URL Scraping",          desc: "Automatically extracts clean article body text from any news URL using newspaper3k, bypassing paywalls gracefully.", tag: "newspaper3k + BeautifulSoup", color: "red" },
  { icon: "📈", title: "Bias & Sentiment",      desc: "Beyond fake/real — the system scores emotional manipulation, political leaning, and sensationalist language patterns.", tag: "VADER + custom classifier", color: "cyan" },
];

export default function Features() {
  const ref = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          const delay = parseInt(e.target.dataset.delay || 0);
          setTimeout(() => e.target.classList.add("visible"), delay);
          io.unobserve(e.target);
        }
      }),
      { threshold: .12 }
    );
    ref.current?.querySelectorAll(".feat-card").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const onMouseMove = (e, card) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
    card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
  };

  return (
    <section id="features" className="features-section" ref={ref}>
      <div className="section-header centered">
        <div className="section-eyebrow">What makes it powerful</div>
        <h2 className="section-title">Built to be <span>undeceivable</span></h2>
      </div>
      <div className="features-grid">
        {FEATURES.map((f, i) => (
          <div
            key={f.title}
            className={`feat-card color-${f.color}`}
            data-delay={i * 90}
            onMouseMove={(e) => onMouseMove(e, e.currentTarget)}
          >
            <div className="feat-icon">{f.icon}</div>
            <div className="feat-title">{f.title}</div>
            <div className="feat-desc">{f.desc}</div>
            <div className="feat-tag">{f.tag}</div>
          </div>
        ))}
      </div>
    </section>
  );
}