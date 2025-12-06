import React from "react";

const steps = [
  { id: 1, title: "광고 문구 입력", description: "분석할 광고 문구를 입력하세요." },
  { id: 2, title: "AI & 규제 DB 분석", description: "과장 표현과 금지 단어를 탐지합니다." },
  { id: 3, title: "위험 점수 산출", description: "0~100 점수로 위험도를 보여줍니다." },
  { id: 4, title: "사용자 피드백", description: "신뢰 여부 투표로 결과를 보완합니다." },
];

const HowItWorks = () => {
  return (
    <section className="py-16 px-6 bg-white">
      <h3 className="text-3xl font-bold text-gray-800 mb-12 text-center">작동 방식</h3>
      <div className="grid md:grid-cols-4 gap-8">
        {steps.map((step) => (
          <div key={step.id} className="text-center p-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xl">
              {step.id}
            </div>
            <h4 className="text-xl font-semibold mb-2">{step.title}</h4>
            <p className="text-gray-600">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
