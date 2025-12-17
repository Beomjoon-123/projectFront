export default function RiskGauge({ score }) {
  const radius = 70;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset =
    circumference - (score / 100) * circumference;

  const color = getColor(score);

  return (
    <div style={styles.wrapper}>
      <svg height={radius * 2} width={radius * 2}>
        {/* 배경 원 */}
        <circle
          stroke="#e5e7eb"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />

        {/* 점수 원 */}
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          style={{
            strokeDashoffset,
            transition: "stroke-dashoffset 0.8s ease",
          }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>

      <div style={styles.score}>{score}</div>
      <div style={{ ...styles.label, color }}>
        {getLabel(score)}
      </div>
    </div>
  );
}

/* ========================= */

function getColor(score) {
  if (score >= 70) return "#dc2626"; // red
  if (score >= 40) return "#f59e0b"; // amber
  return "#16a34a"; // green
}

function getLabel(score) {
  if (score >= 70) return "위험";
  if (score >= 40) return "주의";
  return "안전";
}

/* ========================= */

const styles = {
  wrapper: {
    position: "relative",
    width: 160,
    height: 200,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  score: {
    position: "absolute",
    top: 58,
    fontSize: 36,
    fontWeight: 900,
  },

  label: {
    marginTop: 10,
    fontWeight: 700,
    fontSize: 16,
  },
};
