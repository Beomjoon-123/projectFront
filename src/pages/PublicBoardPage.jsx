import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

export default function PublicBoardPage() {
  const SIZE = 6; // ✅ 페이지당 6개 (3*2)

  // server state
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  // pagination state
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  // UI state
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("latest"); // latest | risk | trust | controversial

  const fetchPage = async (p) => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8080/api/ad/public?page=${p}&size=${SIZE}`,
        { credentials: "include" }
      );
      const json = await res.json();

      // ✅ 백엔드 페이징 응답: data.items, data.totalPages, data.totalCount, data.page
      const data = json.data;
      setList(data?.items || []);
      setPage(data?.page ?? p);
      setTotalPages(data?.totalPages ?? 0);
      setTotalCount(data?.totalCount ?? 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (p) => {
    if (p < 0) return;
    if (totalPages && p >= totalPages) return;
    fetchPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const normalized = useMemo(() => {
    return (list || []).map((item) => {
      const trust = Number(item.trustCount ?? 0);
      const distrust = Number(item.distrustCount ?? 0);
      const total = trust + distrust;

      const trustRate = total === 0 ? null : trust / total;

      const balance = total === 0 ? 0 : 1 - Math.abs(trust - distrust) / total;
      const voteWeight = Math.log10(total + 1);
      const controversialScore = balance * voteWeight;

      return {
        ...item,
        trustCount: trust,
        distrustCount: distrust,
        totalVotes: total,
        trustRate,
        controversialScore,
      };
    });
  }, [list]);

  const filteredSorted = useMemo(() => {
    const q = query.trim().toLowerCase();

    let arr = normalized;
    if (q) {
      arr = arr.filter((x) => (x.content || "").toLowerCase().includes(q));
    }

    const byDateDesc = (a, b) => {
      const da = a.publicAt ? new Date(a.publicAt).getTime() : 0;
      const db = b.publicAt ? new Date(b.publicAt).getTime() : 0;
      return db - da;
    };

    const byRiskDesc = (a, b) =>
      Number(b.riskScore ?? 0) - Number(a.riskScore ?? 0);

    const byTrustDesc = (a, b) => {
      const ta = a.trustRate ?? -1;
      const tb = b.trustRate ?? -1;
      return tb - ta;
    };

    const byControversialDesc = (a, b) =>
      b.controversialScore - a.controversialScore;

    const sorted = [...arr];
    if (sort === "latest") sorted.sort(byDateDesc);
    if (sort === "risk") sorted.sort(byRiskDesc);
    if (sort === "trust") sorted.sort(byTrustDesc);
    if (sort === "controversial") sorted.sort(byControversialDesc);

    return sorted;
  }, [normalized, query, sort]);

  if (loading) {
    return <div style={styles.loading}>공개된 분석 불러오는 중...</div>;
  }

  return (
    <main style={styles.container}>
      <div style={styles.headerRow}>
        <h1 style={styles.title}>🌍 공개된 광고 분석</h1>

        <div style={styles.controls}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="문구 검색 (예: 국내 1위, 의사 추천...)"
            style={styles.search}
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={styles.select}
          >
            <option value="latest">최신순</option>
            <option value="risk">위험도 높은 순</option>
            <option value="trust">신뢰율 높은 순</option>
            <option value="controversial">논쟁 많은 순</option>
          </select>
        </div>
      </div>

      {/* ✅ 전체 개수 표시(선택) */}
      <div style={styles.metaRow}>
        <span style={styles.metaText}>
          총 <strong>{totalCount}</strong>개 · {page + 1}/{Math.max(totalPages, 1)} 페이지
        </span>
      </div>

      {filteredSorted.length === 0 && (
        <p style={styles.empty}>
          {query.trim() ? "검색 결과가 없습니다." : "아직 공개된 분석이 없습니다."}
        </p>
      )}

      <div style={styles.grid}>
        {filteredSorted.map((item) => {
          const risk = Number(item.riskScore ?? 0);
          const trustRate = item.trustRate;
          const trustPct = trustRate == null ? null : Math.round(trustRate * 100);

          const badge = riskBadge(risk);

          return (
            <Link
              key={item.adTextId}
              to={`/analysis/${item.adTextId}`}
              style={styles.card}
            >
              <div style={styles.topRow}>
                <span style={{ ...styles.riskBadge, ...badge.style }}>
                  {badge.label} · 위험도 {risk}
                </span>

                <span style={styles.voteMini}>
                  👍 {item.trustCount}  👎 {item.distrustCount}
                </span>
              </div>

              <p style={styles.content}>
                {(item.content || "").length > 110
                  ? item.content.slice(0, 110) + "..."
                  : item.content}
              </p>

              <div style={styles.bottomRow}>
                <div style={styles.trustBox}>
                  <div style={styles.trustMeta}>
                    <span style={styles.trustTitle}>사용자 신뢰율</span>
                    <strong style={styles.trustValue}>
                      {trustPct == null ? "—" : `${trustPct}%`}
                    </strong>
                    <span style={styles.totalVotes}>({item.totalVotes}표)</span>
                  </div>

                  <div style={styles.barBg}>
                    <div
                      style={{
                        ...styles.barFill,
                        width: `${trustRate == null ? 0 : trustRate * 100}%`,
                        background:
                          trustRate == null
                            ? "#e5e7eb"
                            : trustRate >= 0.7
                            ? "#22c55e"
                            : trustRate >= 0.4
                            ? "#f59e0b"
                            : "#ef4444",
                      }}
                    />
                  </div>
                </div>

                <div style={styles.date}>공개일 {formatDate(item.publicAt)}</div>
              </div>
            </Link>
          );
        })}
      </div>
      {/* ✅ 페이지네이션 UI */}
{totalPages > 1 && (
  <div style={styles.pagination}>
    <button
      style={{
        ...styles.pageBtn,
        ...(page === 0 ? styles.pageBtnDisabled : {}),
      }}
      onClick={() => go(0)}
      disabled={page === 0}
      aria-label="first"
      title="처음"
    >
      {"<<"}
    </button>

    <button
      style={{
        ...styles.pageBtn,
        ...(page === 0 ? styles.pageBtnDisabled : {}),
      }}
      onClick={() => go(page - 1)}
      disabled={page === 0}
      aria-label="prev"
      title="이전"
    >
      {"<"}
    </button>

    {buildPageItems(page, totalPages, 5).map((it, idx) => {
      if (it === "...") {
        return (
          <span key={`dots-${idx}`} style={styles.dots}>
            …
          </span>
        );
      }

      return (
        <button
          key={it}
          style={{
            ...styles.pageNum,
            ...(it === page ? styles.pageNumActive : {}),
          }}
          onClick={() => go(it)}
        >
          {it + 1}
        </button>
      );
    })}

    <button
      style={{
        ...styles.pageBtn,
        ...(page >= totalPages - 1 ? styles.pageBtnDisabled : {}),
      }}
      onClick={() => go(page + 1)}
      disabled={page >= totalPages - 1}
      aria-label="next"
      title="다음"
    >
      {">"}
    </button>

    <button
      style={{
        ...styles.pageBtn,
        ...(page >= totalPages - 1 ? styles.pageBtnDisabled : {}),
      }}
      onClick={() => go(totalPages - 1)}
      disabled={page >= totalPages - 1}
      aria-label="last"
      title="마지막"
    >
      {">>"}
    </button>
  </div>
)}

      {/* ✅ 페이지네이션 UI */}
      
    </main>
  );
}

function formatDate(publicAt) {
  if (!publicAt) return "—";
  const d = new Date(publicAt);
  if (!isNaN(d.getTime())) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }
  return String(publicAt).slice(0, 10);
}

function riskBadge(score) {
  if (score >= 70)
    return { label: "높음", style: { background: "#fee2e2", color: "#991b1b" } };
  if (score >= 40)
    return { label: "주의", style: { background: "#ffedd5", color: "#9a3412" } };
  return { label: "낮음", style: { background: "#dcfce7", color: "#166534" } };
}

function buildPageItems(current, totalPages, windowSize = 5) {
  if (totalPages <= 1) return [0];
  const last = totalPages - 1;

  if (totalPages < windowSize + 2) {
    return Array.from({length: totalPages}, (_, i) => i);
  }

  const half = Math.floor(windowSize / 2);

  let start = Math.max(0, current - half);
  let end = Math.min(last, start + windowSize - 1);

  start = Math.max(0, end - (windowSize - 1));
  const items = [];
  items.push(0);

  if (start > 1) items.push("...");

  for (let i = Math.max(1, start); i <= Math.min(last - 1, end); i++) {
    items.push(i);
  }

  if (end < last - 1) items.push("...");
  items.push(last);

  return items.filter((v, idx, arr) => idx === 0 || v !== arr[idx - 1]);
}

const styles = {
  container: { maxWidth: 1100, margin: "0 auto", padding: "120px 20px" },
  headerRow: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  title: { fontSize: 32, fontWeight: 800, margin: 0 },
  controls: { display: "flex", gap: 10, alignItems: "center" },
  search: {
    width: 360,
    maxWidth: "70vw",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    outline: "none",
  },
  select: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer",
  },

  metaRow: { marginBottom: 16 },
  metaText: { fontSize: 13, color: "#64748b", fontWeight: 700 },

  loading: { padding: 120, textAlign: "center", fontSize: 18 },
  empty: { textAlign: "center", color: "#6b7280", marginTop: 60 },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: 18,
  },

  card: {
    display: "block",
    padding: 18,
    borderRadius: 16,
    background: "#fff",
    textDecoration: "none",
    color: "#111",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    transition: "transform 0.18s ease, box-shadow 0.18s ease",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  riskBadge: {
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  voteMini: { fontSize: 12, color: "#6b7280", fontWeight: 700 },
  content: { fontSize: 15, lineHeight: 1.55, margin: "10px 0 14px" },

  bottomRow: { display: "flex", flexDirection: "column", gap: 10 },
  trustBox: {
    background: "#f9fafb",
    borderRadius: 14,
    padding: 12,
    border: "1px solid #f1f5f9",
  },
  trustMeta: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 },
  trustTitle: { fontSize: 12, color: "#475569", fontWeight: 800 },
  trustValue: { fontSize: 14 },
  totalVotes: { fontSize: 12, color: "#64748b", fontWeight: 700 },

  barBg: {
    width: "100%",
    height: 10,
    background: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
  },
  barFill: { height: "100%", transition: "width 0.35s ease" },
  date: { fontSize: 12, color: "#6b7280", fontWeight: 700 },

  pagination: {
    marginTop: 26,
    display: "flex",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  pageBtn: {
  width: 36,
  height: 36,
  borderRadius: 10,
  border: "1px solid #e5e7eb",
  background: "#fff",
  cursor: "pointer",
  fontWeight: 900,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,       
  lineHeight: 1,       
},
pageBtnDisabled: {
  opacity: 0.4
  , cursor: "not-allowed"
},

  dots: {
    padding: "0 6px"
    , color: "#64748b"
    , fontWeight: 900
    , display: "flex"
    , alignItems: "center"
  },
  pageNum: {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer",
    fontWeight: 900,
  },
  pageNumActive: {
    background: "#111827",
    color: "#fff",
    border: "1px solid #111827",
  },
};
