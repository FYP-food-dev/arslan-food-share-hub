import React from "react";

const steps = [
  {
    title: "1. Donor Lists Food",
    desc: "Restaurants, events, or individuals add surplus food with pickup details.",
  },
  {
    title: "2. Receiver Claims",
    desc: "Verified receivers browse available food and claim what they need.",
  },
  {
    title: "3. Rider Delivers",
    desc: "Admin-approved riders pick up and complete the delivery.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">How It Works</h2>
        <p className="text-gray-500 mb-10">Simple 3-step process from donation to delivery</p>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, idx) => (
            <div key={idx} className="bg-gray-50 rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-green-600 mb-2">{step.title}</h3>
              <p className="text-gray-600 text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;