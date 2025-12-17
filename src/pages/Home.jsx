import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import axios from "axios";

export default function Home() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [previewText, setPreviewText] = useState("");

  if (loading) return null;

  const requireLogin = () => {
    window.dispatchEvent(new Event("auth:required"));
  };

  const handleAnalyzeClick = async () => {
    if (!user) {
      requireLogin();
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:8080/api/ad/analyze",
        { adContent: previewText },
        { withCredentials: true }
      );

      if (res.data.resultCode !== "S-1") return;

      // ✅ 성공 후에만 이동
      navigate(`/analysis/${res.data.data.adTextId}`, {
        state: { result: res.data.data },
      });

    } catch (err) {
      if (err.response?.status === 401) {
        requireLogin();
      }
    }
  };

  return (
    <main style={styles.container}>
      {/* ===== Hero ===== */}
      <section style={styles.hero}>
        <h1 style={styles.title}>Truthify</h1>

        <p style={styles.subtitle}>
          광고 문구의 <strong>과장·허위 가능성</strong>을 AI로 분석합니다.
        </p>

        <p style={styles.description}>
          “국내 1위”, “100% 효과”, “의사 추천”
          <br />
          정말 믿어도 될까요?
        </p>

        {/* 🔥 미리보기 분석 카드 */}
        <div style={styles.previewCard}>
          <div style={styles.previewInner}>
            <textarea
              style={{
                ...styles.previewInput,
                filter: !user ? "blur(2px)" : "none",
              }}
              placeholder="예: 부작용 없이 3일 만에 5kg 감량!"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              onFocus={() => !user && requireLogin()}
            />

            {!user && (
              <div style={styles.previewOverlay}>
                🔒 로그인 후 분석 결과를 확인할 수 있어요
              </div>
            )}
          </div>

          <button style={styles.previewBtn} onClick={handleAnalyzeClick}>
            광고 문구 분석하기
          </button>
        </div>

        {!user && (
          <div style={styles.actions}>
            <button style={styles.secondaryBtn} onClick={requireLogin}>
              로그인 / 회원가입
            </button>
          </div>
        )}
      </section>

      {/* ===== Features ===== */}
      <section style={styles.features}>
        <Feature
          title="🔍 과장 표현 탐지"
          desc="광고에서 자주 쓰이는 과장 문구를 AI가 자동으로 찾아냅니다."
        />
        <Feature
          title="⚠️ 위험 점수 제공"
          desc="문구의 신뢰도를 한눈에 볼 수 있는 점수로 제공합니다."
        />
        <Feature
          title="🗳️ 사용자 신뢰도 피드백"
          desc="다른 사용자들의 판단을 통해 광고 신뢰도를 비교할 수 있습니다."
        />
      </section>
    </main>
  );
}

/* =========================
      Feature Component
========================= */

function Feature({ title, desc }) {
  return (
    <div style={styles.featureBox}>
      <h3 style={{ marginBottom: 8 }}>{title}</h3>
      <p style={{ color: "#555", lineHeight: 1.6 }}>{desc}</p>
    </div>
  );
}

/* =========================
          Styles
========================= */

const styles = {
  container: {
    padding: "100px 20px",
    maxWidth: "1100px",
    margin: "0 auto",
  },

  hero: {
    textAlign: "center",
    marginBottom: "90px",
  },

  title: {
    fontSize: "48px",
    fontWeight: 900,
    marginBottom: "16px",
  },

  subtitle: {
    fontSize: "20px",
    marginBottom: "12px",
  },

  description: {
    color: "#555",
    marginBottom: "40px",
    lineHeight: 1.6,
  },

  /* 🔥 Preview Card */
  previewCard: {
    maxWidth: 720,
    margin: "0 auto 28px",
    padding: 24,
    borderRadius: 20,
    background: "#fff",
    boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
  },

  previewInner: {
    position: "relative",
    borderRadius: 16,
    overflow: "hidden",
    border: "1px solid #c7d2fe",
  },

  previewInput: {
    width: "100%",
    height: 140,
    padding: 16,
    fontSize: 15,
    border: "none",
    resize: "none",
    outline: "none",
    boxSizing: "border-box",
  },

  previewOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(255,255,255,0.75)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 600,
    color: "#3730a3",
    pointerEvents: "none",
  },

  previewBtn: {
    marginTop: 18,
    width: "100%",
    padding: "14px 0",
    borderRadius: 999,
    border: "none",
    fontSize: 16,
    fontWeight: 700,
    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
    color: "#fff",
    cursor: "pointer",
  },

  actions: {
    display: "flex",
    justifyContent: "center",
    marginTop: 10,
  },

  secondaryBtn: {
    padding: "14px 24px",
    fontSize: "16px",
    borderRadius: 8,
    border: "1px solid #2563eb",
    background: "#fff",
    color: "#2563eb",
    cursor: "pointer",
  },

  features: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 24,
  },

  featureBox: {
    padding: 24,
    borderRadius: 16,
    border: "1px solid #eee",
    textAlign: "center",
    background: "#fff",
  },
};
