export default function AiVsUserTrust({ riskScore, trustRate }) {
  const aiPercent = Math.min(Math.max(riskScore, 0), 100);
  const userPercent = Math.round((trustRate ?? 0) * 100);

  const message = getInsight(aiPercent, userPercent);

  return (
    <section style={styles.card}>
      <h3 style={styles.title}>🤖 AI 판단 vs 👥 사용자 인식</h3>

      {/* AI 위험 점수 */}
      <div style={styles.block}>
        <div style={styles.labelRow}>
          <span>AI 위험 점수</span>
          <strong>{aiPercent}점</strong>
        </div>
        <div style={styles.barBg}>
          <div
            style={{
              ...styles.barFill,
              width: `${aiPercent}%`,
              background: aiPercent >= 70
                ? "#ef4444"
                : aiPercent >= 40
                ? "#f59e0b"
                : "#22c55e",
            }}
          />
        </div>
      </div>

      {/* 사용자 신뢰율 */}
      <div style={styles.block}>
        <div style={styles.labelRow}>
          <span>사용자 신뢰율</span>
          <strong>{userPercent}%</strong>
        </div>
        <div style={styles.barBg}>
          <div
            style={{
              ...styles.barFill,
              width: `${userPercent}%`,
              background:
                userPercent >= 70
                  ? "#22c55e"
                  : userPercent >= 40
                  ? "#f59e0b"
                  : "#ef4444",
            }}
          />
        </div>
      </div>

      {/* 자동 해석 문구 */}
      <p style={styles.insight}>{message}</p>
    </section>
  );
}

/* =========================
        Logic
========================= */

function getInsight(ai, user) {
  if (ai >= 70 && user <= 40)
    return "⚠️ AI와 사용자 모두 이 광고를 위험하게 보고 있습니다.";
  if (ai >= 70 && user >= 60)
    return "🤔 AI는 위험하다고 판단했지만 사용자는 비교적 신뢰하고 있습니다.";
  if (ai <= 40 && user <= 40)
    return "❗ AI는 안전하다고 판단했지만 사용자는 불신하고 있습니다.";
  if (ai <= 40 && user >= 60)
    return "✅ AI와 사용자 모두 비교적 안전하다고 판단합니다.";

  return "ℹ️ AI 판단과 사용자 인식이 엇갈리고 있습니다.";
}

/* =========================
        Styles
========================= */

const styles = {
  card: {
    background: "#fff",
    padding: 24,
    borderRadius: 18,
    marginBottom: 20,
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },
  title: {
    fontSize: 18,
    fontWeight: 800,
    marginBottom: 20,
  },
  block: {
    marginBottom: 16,
  },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 6,
    fontSize: 14,
    fontWeight: 600,
  },
  barBg: {
    width: "100%",
    height: 14,
    background: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    transition: "width 0.4s ease",
  },
  insight: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: 600,
    color: "#374151",
  },
};
