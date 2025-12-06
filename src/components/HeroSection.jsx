import React, { useState } from "react";

const HeroSection = ({ handleAnalyze}) => {
  const [adText, setAdText] = useState("");

  const onAnalyzeClick = () => {
    handleAnalyze(adText);
  };

  return (
    <section id="hero" className="bg-indigo-50 py-20 px-6 text-center">
      <h2 className="text-4xl font-bold text-indigo-700 mb-4">
        광고 문구, 얼마나 믿을 수 있나요?
      </h2>
      <p className="text-lg text-gray-700 mb-8">
        Truthify가 과장·허위 가능성을 AI로 분석합니다.
      </p>
      <div className="max-w-2xl mx-auto flex flex-col md:flex-row gap-4">
        <textarea
          value={adText}
          onChange={(e) => setAdText(e.target.value)}
          placeholder="광고 문구를 입력하세요..."
          className="flex-1 p-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={4}
        />
        <button
          onClick={handleAnalyze}
          className="bg-indigo-600 text-white px-6 py-4 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          분석하기
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
