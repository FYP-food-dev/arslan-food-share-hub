import React from "react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import HeroSection from "../../components/home/HeroSection";
import HowItWorks from "../../components/home/HowItWorks";
// import RolesSection from "../../components/home/RolesSection";
// import AboutSection from "../../components/home/AboutSection";
// import ContactSection from "../../components/home/ContactSection";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      {/* <RolesSection /> */}
      {/* <AboutSection /> */}
      {/* <ContactSection /> */}
      <Footer />
    </div>
  );
};

export default HomePage;