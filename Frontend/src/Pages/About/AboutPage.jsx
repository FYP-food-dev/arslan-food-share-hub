import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

const AboutPage = () => {
  const roles = [
    {
      title: "Food Donors",
      badge: "Step 01",
      description:
        "Individuals, restaurants, caterers, and events list surplus food with quantity, freshness details, and pickup location in seconds.",
      points: ["Quick listing form", "Pickup time scheduling", "Track claim & delivery status"],
    },
    {
      title: "Food Receivers",
      badge: "Step 02",
      description:
        "Verified receivers and community kitchens browse available food nearby, claim what they need, and track donation history transparently.",
      points: ["Browse live available meals", "One-click food claim", "Post-delivery feedback system"],
    },
    {
      title: "Verified Riders",
      badge: "Step 03",
      description:
        "Our riders don't get instant access. Every rider submits vehicle details and goes through mandatory Admin approval before handling deliveries.",
      points: ["Admin vehicle verification", "Available delivery queue", "Live completion tracking"],
    },
  ];

  const values = [
    {
      title: "Admin-Verified Trust",
      desc: "Every rider profile is manually reviewed and approved by administrators to ensure community safety.",
    },
    {
      title: "Zero-Waste Mission",
      desc: "We turn surplus event and kitchen food into meals for those in need instead of letting it end up in landfills.",
    },
    {
      title: "Full Transparency",
      desc: "From listing creation to delivery completion and receiver feedback, every step is logged and visible.",
    },
    {
      title: "Community First",
      desc: "Built specifically to connect local donors, receivers, and riders across Lahore efficiently.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      {/* 1. Hero Banner */}
      <section className="bg-gradient-to-br from-green-900 via-green-800 to-gray-900 text-white py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <span className="inline-block bg-green-500/20 border border-green-400/30 text-green-300 text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-4">
            About Our Platform
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-5 leading-tight">
            Bridging Surplus Food & <span className="text-green-400">Communities in Lahore</span>
          </h1>
          <p className="text-green-100/90 text-lg max-w-3xl mx-auto leading-relaxed">
            Food Donation is a role-based food rescue and redistribution network designed to
            connect food donors, verified receivers, and admin-approved riders on a single trusted platform.
          </p>
        </div>
      </section>

      {/* 2. Problem & Solution */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-stretch">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-8">
            <span className="text-red-600 text-xs font-bold uppercase tracking-wider">
              The Challenge
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mt-2 mb-4">
              Good Food Wasted While People Go Hungry
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Every day in Lahore, fresh meals from weddings, restaurants, and households are thrown away due to a lack of organized pickup and redistribution.
            </p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Surplus food has no fast communication channel.</li>
              <li>• Unverified delivery volunteers create trust issues.</li>
              <li>• Receivers often don't know where food is available.</li>
            </ul>
          </div>

          <div className="bg-green-50 border border-green-100 rounded-2xl p-8">
            <span className="text-green-700 text-xs font-bold uppercase tracking-wider">
              Our Solution
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mt-2 mb-4">
              A Controlled, Verified Rescue Network
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              We built a structured workflow where Donors list food, Receivers claim it, and only Admin-approved Riders can deliver it—ensuring safety and accountability at every step.
            </p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Centralized listing and claim management.</li>
              <li>• Rider onboarding gated by Admin Approval.</li>
              <li>• End-to-end delivery and feedback tracking.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. How Roles Work */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              How the Ecosystem Works
            </h2>
            <p className="text-gray-600">
              Three core roles working together under Admin governance to make every donation reliable.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {roles.map((role) => (
              <div
                key={role.title}
                className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <span className="inline-block bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full mb-4">
                    {role.badge}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {role.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-5">
                    {role.description}
                  </p>
                </div>
                <ul className="space-y-2 border-t pt-4 text-sm text-gray-700">
                  {role.points.map((point, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-green-600 font-bold">✓</span> {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Core Principles */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              What Makes Our System Different
            </h2>
            <p className="text-gray-600">
              Designed with real-world verification and accountability instead of open unverified signups.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((item, idx) => (
              <div
                key={idx}
                className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
              >
                <div className="h-10 w-10 rounded-lg bg-green-500 text-white flex items-center justify-center font-bold mb-4">
                  0{idx + 1}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Call To Action */}
      <section className="py-16 px-4 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            Want to Contribute to Food Rescue?
          </h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Join as a Donor to share surplus meals, as a Receiver to claim food, or apply as a Rider to help deliver.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/signup"
              className="bg-green-500 hover:bg-green-600 text-white font-bold px-7 py-3 rounded-xl shadow-md transition"
            >
              Create an Account
            </Link>
            <Link
              to="/login"
              className="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold px-7 py-3 rounded-xl transition"
            >
              Login to Dashboard
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutPage;