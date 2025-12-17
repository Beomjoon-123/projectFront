import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function FeedbackBox({
  trustCount = 0,
  distrustCount = 0,
  myVote,
  onVote,
}) {
  const { user } = useAuth();

  const isTrust = myVote === 1;
  const isDistrust = myVote === 0;
  const isVoted = myVote !== null;

  const requireLogin = () => {
    window.dispatchEvent(new Event("auth:required"));
  };

  const handleVote = (value) => {
    if (!user) {
      requireLogin();
      return;
    }
    if (myVote === null) {
      onVote(value);
      return;
    }

    if (myVote === value) return;

    const ok = window.confirm("🔄 투표를 변경하시겠어요?");
    if (ok) {
      onVote(value);
    }
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>🤔 이 분석 결과, 신뢰하시나요?</h3>

      <div style={styles.buttons}>
        <button
          style={{
            ...styles.btn,
            ...styles.trust,
            opacity: isTrust ? 0.5 : 1,
            border: isTrust ? "2px solid #22c55e" : "none",
          }}
          onClick={() => handleVote(1)}
        >
          👍 신뢰해요 <span>{trustCount}</span>
        </button>

        <button
          style={{
            ...styles.btn,
            ...styles.distrust,
            opacity: isDistrust ? 0.5 : 1,
            border: isDistrust ? "2px solid #ef4444" : "none",
          }}
          onClick={() => handleVote(0)}
        >
          👎 과장 같아요 <span>{distrustCount}</span>
        </button>
      </div>

      {myVote !== null && (
        <p style={{
          marginTop: 12
          , fontSize: 14
          , fontWeight: 600
          , color: myVote === 1 ? "#16a34a" : "#dc2626",
        }}>
          {myVote === 1
           ? "✅ 이미 ‘신뢰해요’로 투표하셨습니다"
      : "⚠️ 이미 ‘과장 같아요’로 투표하셨습니다"}
        </p>
      )}
    </div>
  );
}

/* ========================= */

const styles = {
  card: {
    marginTop: 40,
    padding: 24,
    borderRadius: 18,
    background: "#fff",
    border: "1px solid #eee",
    textAlign: "center",
  },

  title: {
    fontSize: 18,
    fontWeight: 800,
    marginBottom: 20,
  },

  buttons: {
    display: "flex",
    justifyContent: "center",
    gap: 16,
  },

  btn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 20px",
    borderRadius: 999,
    fontSize: 15,
    fontWeight: 700,
    border: "none",
    cursor: "pointer",
  },

  trust: {
    background: "#ecfeff",
    color: "#0369a1",
  },

  distrust: {
    background: "#fef2f2",
    color: "#991b1b",
  },

  count: {
    marginLeft: 6,
    fontWeight: 900,
  },

  notice: {
    marginTop: 12,
    fontSize: 13,
    color: "#6b7280",
  },
  activeDistrust: {
    background: "#ef4444"
    , color: "#fff",
  },
  activeTrust: {
    background: "#22c55e"
    , color: "#fff",
  },
  voted: {
    marginTop: 12
    , fontSize: 13
    , color: "#16a34a"
    , fontWeight: 600,
  }
};
