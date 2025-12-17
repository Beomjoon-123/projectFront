import { use, useState } from "react";

export default function HighlightedText({ text, highlights = [] }) {
    const [tooltip, setTooltip] = useState(null);
    if (!text) return null;
    let nodes = [text];

  highlights.forEach(({ sentence, reason }, idx) => {
    nodes = nodes.flatMap((node) => {
      if (typeof node !== "string") return [node];

      return node.split(sentence).flatMap((part, i, arr) =>
        i < arr.length - 1
          ? [
              part,
              <span
                key={`${idx}-${i}`}
                style={styles.highlight}
                onMouseEnter={() => setTooltip({ sentence,reason })}
                onMouseLeave={() => setTooltip(null)}
              >
                ⚠️ {sentence}
              </span>,
            ]
          : [part]
      );
    });
  });
  return (
    <p style={styles.text}>
      {nodes}
      {tooltip && (
        <span style={styles.tooltip}>
            <storng>위험 사유</storng>
            <div style={{marginTop: 6}}>{tooltip.reason}</div>
        </span>
      )}  
    </p>
  );
}

const styles = {
  text: {
    fontSize: 16,
    lineHeight: 1.8,
    color: "#111",
    position: "relative",
  },

  highlight: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontWeight: 700,
    padding: "2px 4px",
    borderRadius: 6,
    margin: "0 2px",
  },

  tooltip: {
    position: "absolute"
    , background: "#111827"
    , color: "#fff"
    , padding: "10px 14px"
    , borderRadius: 8
    , fontSize: 13
    , maxWidth: 260
    , boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)"
    , zIndex: 100,
  }
};
