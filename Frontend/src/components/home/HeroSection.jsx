import React from "react";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden">
      
      {/* 1. Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/videos/hero-poster.jpg"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/public/hero-bg.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* 2. Dark Green/Black Overlay for Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-green-950/90 via-black/75 to-black/50" />

      {/* 3. Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid md:grid-cols-2 gap-10 items-center w-full">
        
        {/* Left Text */}
        <div>
          <span className="inline-block bg-green-500/20 border border-green-400/30 text-green-300 text-xs font-bold px-3 py-1 rounded-full mb-4 backdrop-blur-sm">
            {/* Lahore Food Rescue Network */}Food Rescue Network
          </span>

          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-4 drop-shadow-md">
            Extra food {/*Share Surplus Food*/},{" "}
            <span className="text-green-400">can feed those in need</span>
          </h1>

          <p className="text-gray-200 text-lg mb-8 max-w-lg">
            Connect with verified donors, receivers, and riders to redistribute
            extra food safely and quickly.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/signup"
              className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition transform hover:-translate-y-0.5"
            >
              Get Started
            </Link>
            <a
              href="#about"
              className="bg-white/10 border border-white/30 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-xl backdrop-blur-sm transition"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Right Glassmorphism Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">How It Helps</h3>
          <ul className="space-y-3 text-gray-100">
            <li className="flex items-center gap-2">
              <span className="text-green-400">✅</span> Donors list surplus food in seconds
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✅</span> Receivers claim available meals
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✅</span> Admin-approved riders deliver safely
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✅</span> Real-time status and notifications
            </li>
          </ul>
        </div>

      </div>
    </section>
  );
};

export default HeroSection;









// import React from "react";
// import { Link } from "react-router-dom";

// const HeroSection = () => {
//   return (
//     <section className="bg-gray-50 py-20 px-4">
//       <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
        
//         <div>
//           <span className="inline-block bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full mb-4">
//             Lahore Food Rescue Network
//           </span>
//           <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-4">
//             Share Surplus Food, <span className="text-green-600">Feed Lahore</span>
//           </h1>
//           <p className="text-gray-600 text-lg mb-6">
//             Connect with verified donors, receivers, and riders to redistribute extra food safely and quickly.
//           </p>

//           <div className="flex flex-wrap gap-4">
//             <Link
//               to="/signup"
//               className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-xl shadow-md transition"
//             >
//               Get Started
//             </Link>
//             <a
//               href="#about"
//               className="bg-white border border-gray-300 hover:border-green-500 text-gray-700 font-semibold px-6 py-3 rounded-xl transition"
//             >
//               Learn More
//             </a>
//           </div>
//         </div>

//         <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
//           <h3 className="text-xl font-bold text-gray-800 mb-4">How It Helps</h3>
//           <ul className="space-y-3 text-gray-600">
//             <li>✅ Donors list surplus food in seconds</li>
//             <li>✅ Receivers claim available meals</li>
//             <li>✅ Admin-approved riders deliver safely</li>
//             <li>✅ Real-time status and notifications</li>
//           </ul>
//         </div>

//       </div>
//     </section>
//   );
// };

// export default HeroSection;