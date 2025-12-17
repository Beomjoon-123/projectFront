import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const location = useLocation();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/ad/my", {
          credentials: "include",
        });

        if (!res.ok) {
          setHistory([]);
          return;
        }

        const json = await res.json();
        setHistory(json.data || []);
      } catch (e) {
        console.error("히스토리 조회 실패", e);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <aside style={styles.sidebar}>
      <h3 style={styles.title}>📊 내 분석 히스토리</h3>

      {loading && <p style={styles.empty}>불러오는 중...</p>}

      {!loading && history.length === 0 && (
        <p style={styles.empty}>아직 분석 기록이 없습니다</p>
      )}

      <div style={styles.list}>
        {history.map((item) => (
          <Link
            key={item.adTextId}
            to={`/analysis/${item.adTextId}`}
            style={{
              ...styles.item,
              ...(location.pathname === `/analysis/${item.adTextId}`
                ? styles.active
                : {}),
            }}
          >
            <p style={styles.text}>{item.content}</p>
            <span style={styles.score(item.riskScore)}>
              {item.riskScore}점
            </span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
const styles = {
  sidebar: {
    width: 280,
    borderRight: "1px solid #e5e7eb",
    padding: 20,
    background: "#fff",
    overflowY: "auto",
  },
  title: {
    fontSize: 16,
    fontWeight: 800,
    marginBottom: 16,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  item: {
    padding: 12,
    borderRadius: 10,
    textDecoration: "none",
    background: "#f9fafb",
    color: "#111",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  active: {
    background: "#eef2ff",
    border: "1px solid #6366f1",
  },
  empty: {
    fontSize: 13
    , color: "#9ca3af"
    , marginTop: 20,
  },
  text: {
    fontSize: 13,
    fontWeight: 600,
    flex: 1,
    marginRight: 10,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  score: (s) => ({
    fontWeight: 800,
    color: s >= 70 ? "#dc2626" : s >= 40 ? "#f59e0b" : "#16a34a",
  }),
};
