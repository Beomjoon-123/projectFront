import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import RiskGauge from "../components/RiskGauge";
import HighlightedText from "../components/HighlightedText";
import FeedbackBox from "../components/FeedbackBox";
import AiVsUserTrust from "../components/AiVsUserTrust";

export default function AnalysisPage() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [myVote, setMyVote] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isPublic, setIsPublic] = useState(false);

  const requireLogin = () => {
    window.dispatchEvent(new Event("auth:required"));
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/ad/${id}/feedback/stats`,
        { credentials: "include" }
      );
      const json = await res.json();
      if (json?.resultCode?.startsWith("S")) setStats(json.data);
      else setStats(null);
    } catch (e) {
      setStats(null);
    }
  };

  const fetchMyVote = async () => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/ad/${id}/feedback/me`,
        { credentials: "include" }
      );
      const json = await res.json();
      // 비로그인은 S-1 + data null
      if (json?.resultCode?.startsWith("S")) setMyVote(json.data);
      else setMyVote(null);
    } catch (e) {
      setMyVote(null);
    }
  };

  const handleVote = async (trustScore) => {
    try {
      const res = await fetch(`http://localhost:8080/api/ad/${id}/feedback`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adTextId: Number(id),
          trustScore,
        }),
      });

      if (res.status === 401) {
        requireLogin();
        return;
      }

      const json = await res.json();
      if (json?.resultCode?.startsWith("S")) {
        await fetchStats();
        await fetchMyVote();
      } else {
        alert(json?.msg || "피드백 저장 실패");
      }
    } catch (e) {
      alert("피드백 저장 실패");
    }
  };

  const handleTogglePublic = async () => {
    if (!data?.isOwner) return;

    const next = !data.isPublic;

    if (next) {
      const ok = window.confirm(
        "이 분석 결과를 공개하시겠습니까?\n공개 후에는 누구나 볼 수 있어요."
      );
      if (!ok) return;
    }

    try {
      const res = await fetch(`http://localhost:8080/api/ad/${id}/visibility`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: next }),
      });

      if (res.status === 401) {
        requireLogin();
        return;
      }

      const json = await res.json();

      if (json?.resultCode?.startsWith("S")) {
        setData((prev) => (prev ? { ...prev, isPublic: next } : prev));
        setIsPublic(next);
        alert(next ? "✅ 공개로 전환되었습니다" : "🔒 비공개로 전환되었습니다");
      } else {
        alert(json?.msg || "공개/비공개 변경 실패");
      }
    } catch (e) {
      alert("공개/비공개 변경 실패");
    }
  };

  useEffect(() => {
    let alive = true;

    const run = async () => {
      setLoading(true);

      try {
        const res = await fetch(`http://localhost:8080/api/ad/${id}/detail`, {
          credentials: "include",
        });

        // detail은 permitAll이지만, 혹시 정책 변경 시 대비
        if (res.status === 401) {
          requireLogin();
          if (alive) setLoading(false);
          return;
        }

        const json = await res.json();

        if (!json?.resultCode?.startsWith("S") || !json?.data) {
          alert(json?.msg || "분석 결과를 불러오지 못했습니다.");
          if (alive) setLoading(false);
          return;
        }

        if (!alive) return;

        setData(json.data);
        setIsPublic(Boolean(json.data.isPublic));

        await fetchStats();
        await fetchMyVote();

        if (alive) setLoading(false);
      } catch (e) {
        alert("분석 결과를 불러오지 못했습니다.");
        if (alive) setLoading(false);
      }
    };

    run();

    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return <div style={styles.loading}>분석 결과 불러오는 중...</div>;
  }

  if (!data) {
    return <div style={styles.loading}>분석 결과가 없습니다.</div>;
  }

  const hrs = Array.isArray(data.highRiskSentences) ? data.highRiskSentences : [];
  const matched = Array.isArray(data.matchedBanWords) ? data.matchedBanWords : [];

  return (
    <main style={styles.container}>
      <h1 style={styles.title}>광고 분석 결과</h1>

      {/* 🔓 공개/비공개 토글 (소유자만) */}
      {data?.isOwner && (
        <section style={styles.card}>
          <div style={styles.publicRow}>
            <div>
              <div style={{ fontWeight: 800, marginBottom: 6 }}>공개 설정</div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>
                {isPublic ? "현재 게시판에 공개되어 있어요." : "현재 비공개 상태입니다."}
              </div>
            </div>

            <button
              onClick={handleTogglePublic}
              style={{
                ...styles.toggle,
                background: isPublic ? "#22c55e" : "#e5e7eb",
              }}
            >
              <span
                style={{
                  ...styles.knob,
                  left: isPublic ? 26 : 4,
                }}
              />
            </button>
          </div>
        </section>
      )}

      {/* 📄 광고 원문 + 하이라이트 */}
      <section style={styles.card}>
        <h3>📄 광고 원문 분석</h3>
        <HighlightedText text={data.adText} highlights={hrs} />
      </section>

      {/* 🚫 매칭된 금지/위험 단어 태그 */}
      {matched.length > 0 && (
        <section style={styles.card}>
          <h3>🚫 매칭된 금지 / 위험 단어</h3>
          <div style={styles.tagWrap}>
            {matched.map((w, idx) => (
              <span key={idx} style={styles.tag}>
                {w}
              </span>
            ))}
          </div>
          <div style={{ fontSize: 13, color: "#6b7280", marginTop: 10 }}>
            * DB에 등록된 활성 금지어와의 매칭 결과입니다.
          </div>
        </section>
      )}

      {/* 🎯 위험 점수 */}
      <section style={{ ...styles.card, textAlign: "center" }}>
        <h3 style={{ marginBottom: 16 }}>위험 점수</h3>
        <RiskGauge score={data.riskScore} />
      </section>

      {/* 🤖 AI 요약 */}
      <section style={styles.card}>
        <h3>🤖 AI 분석 요약</h3>
        <p style={{ lineHeight: 1.7 }}>{data.summary}</p>
      </section>

      {/* 📊 상세 지표 */}
      {(data.exgCount != null || data.banWordCount != null) && (
        <section style={styles.grid}>
          {data.exgCount != null && (
            <div style={styles.statBox}>
              <h4>과장 표현</h4>
              <strong>{data.exgCount}개</strong>
            </div>
          )}
          {data.banWordCount != null && (
            <div style={styles.statBox}>
              <h4>금지 / 위험 단어</h4>
              <strong>{data.banWordCount}개</strong>
            </div>
          )}
        </section>
      )}

      {/* 🧑‍🤝‍🧑 사용자 신뢰도 */}
      {stats && (
        <section style={styles.card}>
          <h3>🗳️ 사용자 신뢰도</h3>

          <div style={styles.trustRow}>
            <span>👍 신뢰 {stats.trustCount}</span>
            <span>👎 불신 {stats.distrustCount}</span>
            <span>
              신뢰율 <strong>{Math.round((stats.trustRate || 0) * 100)}%</strong>
            </span>
          </div>

          <AiVsUserTrust riskScore={data.riskScore} trustRate={stats.trustRate || 0} />

          <div style={styles.barBg}>
            <div
              style={{
                ...styles.barFill,
                width: `${(stats.trustRate || 0) * 100}%`,
                background:
                  (stats.trustRate || 0) >= 0.7
                    ? "#22c55e"
                    : (stats.trustRate || 0) >= 0.4
                    ? "#f59e0b"
                    : "#ef4444",
              }}
            />
          </div>
        </section>
      )}

      {/* ⚠️ 주의 문구 상세 */}
      {hrs.length > 0 && (
        <section style={styles.card}>
          <h3>⚠️ 주의 문구</h3>
          <ul style={{ paddingLeft: 18 }}>
            {hrs.map((item, i) => (
              <li key={i} style={styles.warnItem}>
                <strong>{item?.sentence ?? String(item)}</strong>
                {item?.reason && <div style={styles.warnReason}>{item.reason}</div>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 👍👎 피드백 */}
      <FeedbackBox
        trustCount={stats?.trustCount ?? 0}
        distrustCount={stats?.distrustCount ?? 0}
        myVote={myVote}
        onVote={handleVote}
      />
    </main>
  );
}

const styles = {
  container: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "120px 20px",
  },

  title: {
    fontSize: 32,
    fontWeight: 800,
    marginBottom: 30,
  },

  loading: {
    padding: 120,
    textAlign: "center",
    fontSize: 18,
  },

  card: {
    background: "#fff",
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginBottom: 20,
  },

  statBox: {
    background: "#f9fafb",
    padding: 20,
    borderRadius: 14,
    textAlign: "center",
    fontSize: 18,
  },

  warnItem: {
    color: "#991b1b",
    fontWeight: 600,
    marginBottom: 12,
  },

  warnReason: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
    fontWeight: 400,
  },

  publicRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  toggle: {
    width: 52,
    height: 30,
    borderRadius: 999,
    border: "none",
    position: "relative",
    cursor: "pointer",
    transition: "0.2s",
  },

  knob: {
    position: "absolute",
    top: 4,
    width: 22,
    height: 22,
    borderRadius: "50%",
    background: "#fff",
    transition: "0.2s",
  },

  trustRow: {
    display: "flex",
    gap: 16,
    marginBottom: 12,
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

  tagWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },

  tag: {
    padding: "8px 12px",
    borderRadius: 999,
    background: "#fee2e2",
    color: "#991b1b",
    fontWeight: 700,
    fontSize: 13,
    border: "1px solid #fecaca",
  },
};
