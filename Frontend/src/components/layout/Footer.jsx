import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div>
            <div className="h-9 w-9 rounded-lg overflow-hidden shadow flex items-center justify-center bg-white shrink-0">
    <img
      src="/public/logo.jpeg"
      alt="Food Donation Logo"
      className="w-full h-full object-cover scale-[1.55]"
    />
  </div>
          <h3 className="text-white text-lg font-bold mb-2">Food Donation</h3>
          <p className="text-sm text-gray-400">
            Sharing surplus food with those in need through a verified donor, receiver, and rider network.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          {/* <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-green-400">Home</Link></li>
            <li><Link to="/about" className="hover:text-green-400">About</Link></li>
            <li><Link to="/contact" className="hover:text-green-400">Contact</Link></li>
            <li><Link to="/login" className="hover:text-green-400">Login</Link></li>
          </ul> */}
          <ul className="space-y-2 text-sm">
            <li><Link to="/" onClick={() => setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50)} className="hover:text-green-400">Home</Link></li>
            <li><Link to="/about" onClick={() => setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50)} className="hover:text-green-400">About</Link></li> 
            <li><Link to="/contact"  onClick={() => setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50)} className="hover:text-green-400" > Contact </Link></li>
            <li> <Link to="/login" onClick={() => setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50)} className="hover:text-green-400" >  Login </Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <p className="text-sm text-gray-400">Lahore, Pakistan</p>
          <p className="text-sm text-gray-400">support@fooddonation.pk</p>
        </div>
      </div>

      <div className="border-t border-gray-800 mt-8 pt-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Food Donation Lahore. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;