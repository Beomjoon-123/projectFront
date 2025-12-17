import { useState } from "react";
import RiskGauge from "./RiskGauge";
import HighlightedText from "./HighlightedText";

export default function AnalyzeResult({ result, onFeedback }) {
  const [feedback, setFeedback] = useState(null);

  const level = getRiskLevel(result.riskScore);

  const handleFeedback = (value) => {
    setFeedback(value);
    onFeedback?.(value); // 있으면 부모로 전달
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* ① 종합 판단 */}
        <div style={styles.header}>
          <RiskGauge score={result.riskScore} />
          <p style={{ ...styles.levelText, color: level.color }}>
            {level.icon} {level.text}
          </p>
        </div>

        {/* ② 원문 하이라이트 */}
        <section style={styles.section}>
          <h3>📄 광고 원문 분석</h3>
          <HighlightedText
            text={result.originalText}
            highlights={result.highRiskSentences}
          />
        </section>

        {/* ③ 수치 요약 */}
        <section style={styles.metrics}>
          <Metric label="과장 표현" value={result.exgCount} />
          <Metric label="금지어" value={result.banWordCount} />
          <Metric label="위험 점수" value={result.riskScore} />
        </section>

        {/* ④ AI 코멘트 */}
        <section style={styles.section}>
          <h3>🤖 AI 분석 요약</h3>
          <p style={styles.comment}>{result.summary}</p>
        </section>

        {/* ⑤ 사용자 피드백 */}
        <section style={styles.feedback}>
          <span>이 분석 결과를 신뢰하시나요?</span>

          <button
            disabled={feedback !== null}
            onClick={() => handleFeedback(1)}
            style={{
              ...styles.feedbackBtn,
              background: feedback === 1 ? "#22c55e" : "#e5e7eb",
            }}
          >
            👍 신뢰
          </button>

          <button
            disabled={feedback !== null}
            onClick={() => handleFeedback(0)}
            style={{
              ...styles.feedbackBtn,
              background: feedback === 0 ? "#ef4444" : "#e5e7eb",
            }}
          >
            👎 불신
          </button>
        </section>
      </div>
    </div>
  );
}

/* =========================
        Sub
========================= */

const Metric = ({ label, value }) => (
  <div style={styles.metric}>
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

function getRiskLevel(score) {
  if (score >= 70)
    return { text: "허위·과장 가능성이 높습니다", color: "#dc2626", icon: "⚠️" };
  if (score >= 40)
    return { text: "주의가 필요한 광고입니다", color: "#f59e0b", icon: "ℹ️" };
  return { text: "비교적 안전한 광고입니다", color: "#16a34a", icon: "✅" };
}

/* =========================
        Styles
========================= */

const styles = {
  wrapper: {
    display: "flex",
    justifyContent: "center",
    marginTop: 40,
  },
  card: {
    width: "100%",
    maxWidth: 760,
    background: "#fff",
    padding: 36,
    borderRadius: 22,
    boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
  },
  header: {
    textAlign: "center",
  },
  levelText: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: 700,
  },
  section: {
    marginTop: 32,
  },
  metrics: {
    display: "flex",
    gap: 16,
    marginTop: 28,
  },
  metric: {
    flex: 1,
    background: "#f8fafc",
    borderRadius: 14,
    padding: 14,
    textAlign: "center",
    fontSize: 14,
  },
  comment: {
    lineHeight: 1.7,
    color: "#374151",
  },
  feedback: {
    marginTop: 36,
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  feedbackBtn: {
    padding: "8px 18px",
    borderRadius: 999,
    border: "none",
    fontWeight: 600,
    cursor: "pointer",
  },
};
