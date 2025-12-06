import React from "react";

const dummyData = [
  { id: 1, text: "절대 실패 없는 다이어트!", score: 78, exaggerations: 2, bannedWords: 1 },
  { id: 2, text: "100% 효과 보장 피부크림", score: 85, exaggerations: 3, bannedWords: 2 },
  { id: 3, text: "전문가 인증! 건강보조식품", score: 65, exaggerations: 1, bannedWords: 1 },
];

const RecentAnalyses = () => {
  return (
    <section className="py-16 px-6 max-w-7xl mx-auto">
      <h3 className="text-3xl font-bold text-gray-800 mb-8 text-center">최근 분석 사례</h3>
      <div className="grid md:grid-cols-3 gap-6">
        {dummyData.map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <p className="text-gray-800 font-semibold mb-2">{item.text}</p>
            <p className="text-sm text-gray-500 mb-2">
              위험 점수: <span className="font-bold">{item.score}</span>
            </p>
            <p className="text-sm text-gray-500 mb-2">
              과장 표현: {item.exaggerations}, 금지 단어: {item.bannedWords}
            </p>
            <button className="mt-2 text-indigo-600 hover:underline">자세히 보기</button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecentAnalyses;
