import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css"; // ✅ 반드시 설치 후 import

const AnalysisResult = ({ analysis }) => {
  // 예시 데이터 (analysis prop 없으면 기본값)
  const result = analysis || {
    text: "3일 만에 무조건 살 빠지는 다이어트!",
    riskScore: 78,
    exaggerations: ["무조건", "3일 만에"],
    bannedWords: ["다이어트"],
  };

  return (
    <section className="py-16 px-6 max-w-4xl mx-auto">
      <h3 className="text-3xl font-bold text-gray-800 mb-8 text-center">분석 결과</h3>

      {/* 위험 점수 게이지 */}
      <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
        <div className="w-40 h-40 mx-auto md:mx-0">
          <CircularProgressbar
            value={result.riskScore}
            text={`${result.riskScore}%`}
            styles={buildStyles({
              textColor: "#4F46E5",
              pathColor: result.riskScore > 70 ? "#DC2626" : "#4F46E5",
              trailColor: "#E5E7EB",
            })}
          />
        </div>

        {/* 원문 + 하이라이트 */}
        <div className="flex-1 bg-white p-6 rounded-lg shadow">
          <p className="text-gray-800 mb-4">
            {result.text.split(" ").map((word, idx) => {
              if (result.exaggerations.includes(word)) {
                return <span key={idx} className="bg-yellow-200 px-1 rounded">{word} </span>;
              }
              if (result.bannedWords.includes(word)) {
                return <span key={idx} className="bg-red-200 px-1 rounded">{word} </span>;
              }
              return word + " ";
            })}
          </p>

          <div className="text-sm text-gray-500 space-y-1">
            <p>과장 표현: {result.exaggerations.join(", ")}</p>
            <p>금지 단어: {result.bannedWords.join(", ")}</p>
          </div>
        </div>
      </div>

      {/* 사용자 신뢰 투표 */}
      <div className="text-center mt-6">
        <p className="mb-2 text-gray-700 font-semibold">이 결과를 신뢰하시나요?</p>
        <div className="flex justify-center gap-4">
          <button className="bg-green-500 text-white px-6 py-3 rounded hover:bg-green-600 transition">👍 신뢰</button>
          <button className="bg-red-500 text-white px-6 py-3 rounded hover:bg-red-600 transition">👎 불신</button>
        </div>
      </div>
    </section>
  );
};

export default AnalysisResult;
