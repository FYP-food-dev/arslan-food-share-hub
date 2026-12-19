import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { SendContactMessage } from "../../services/contactService";

const ContactPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    category: "General",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Full name is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }
    if (form.message.trim().length < 15) {
      newErrors.message = "Please write at least 15 characters so we can help properly.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });

    if (!validate()) return;

    setSubmitting(true);
    const result = await SendContactMessage(form);
    setSubmitting(false);

    if (result.success) {
      setStatus({
        type: "success",
        text: "Your message has been sent successfully. Our team will respond within 24–48 hours.",
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        category: "General",
        subject: "",
        message: "",
      });
    } else {
      const msg =
        typeof result.error === "object"
          ? Object.values(result.error).flat().join(" ")
          : result.error;
      setStatus({ type: "error", text: msg || "Something went wrong." });
    }
  };

  const faqs = [
    {
      q: "How do I register as a Rider?",
      a: "Sign up with the Rider role, fill in your vehicle type and vehicle number. Your profile stays PENDING until an Admin verifies it.",
    },
    {
      q: "Why can't I accept deliveries yet?",
      a: "Only Admin-approved riders can view and accept delivery requests. Once your status changes to APPROVED, the delivery queue unlocks.",
    },
    {
      q: "How quickly is a food listing claimed?",
      a: "Available listings appear to Receivers immediately. Once claimed, the status updates in real time across dashboards.",
    },
    {
      q: "Can organizations or NGOs partner with us?",
      a: "Yes. Choose 'NGO / Partnership' in the form and share your organization details; our team will contact you.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      {/* 1. Header Banner */}
      <section className="bg-gradient-to-br from-green-900 via-green-800 to-gray-900 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <span className="inline-block bg-green-500/20 border border-green-400/30 text-green-300 text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-4">
            Support & Communication
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Get in Touch with <span className="text-green-400">Food Donation</span>
          </h1>
          <p className="text-green-100/90 max-w-2xl mx-auto text-lg">
            Questions about donating food, claiming meals, rider verification, or partnerships? Send us a message and our team will get back to you.
          </p>
        </div>
      </section>

      {/* 2. Main Contact Grid */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-8 items-start">
          
          {/* Left: Info Cards */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Location</p>
                  <p className="text-gray-700 font-medium">Lahore, Punjab, Pakistan</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Email Support</p>
                  <p className="text-gray-700 font-medium">support@fooddonation.pk</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Helpline</p>
                  <p className="text-gray-700 font-medium">+92 300 1234567</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Operating Hours</p>
                  <p className="text-gray-700 font-medium">Mon – Sat: 9:00 AM – 8:00 PM</p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-100 rounded-2xl p-6">
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Need Rider Verification Help?
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                If your rider profile is stuck in <strong>PENDING</strong> status, mention your vehicle number and registered username in the message so the Admin team can review it quickly.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-base font-bold text-gray-900 mb-2">
                Quick Actions
              </h3>
              <div className="flex flex-col gap-2 mt-3">
                <Link
                  to="/about"
                  className="text-sm font-semibold text-green-600 hover:text-green-700"
                >
                  → Learn how the platform works
                </Link>
                <Link
                  to="/signup"
                  className="text-sm font-semibold text-green-600 hover:text-green-700"
                >
                  → Create a Donor / Receiver / Rider account
                </Link>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-green-600 hover:text-green-700"
                >
                  → Already registered? Login here
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-3 bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Send Us a Message</h2>
            <p className="text-sm text-gray-500 mb-6">
              Fill out the form below and choose the relevant department.
            </p>

            {status.text && (
              <div
                className={`p-4 rounded-xl text-sm mb-6 border ${
                  status.type === "success"
                    ? "bg-green-50 border-green-200 text-green-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                {status.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Ahmed Khan"
                    className={`w-full border p-3 rounded-lg text-sm focus:outline-none ${
                      errors.name ? "border-red-400" : "border-gray-300 focus:border-green-500"
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={`w-full border p-3 rounded-lg text-sm focus:outline-none ${
                      errors.email ? "border-red-400" : "border-gray-300 focus:border-green-500"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+92 3XX XXXXXXX"
                    className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:border-green-500 bg-white"
                  >
                    <option value="General">General Inquiry</option>
                    <option value="Donor">Donor Support</option>
                    <option value="Receiver">Receiver Support</option>
                    <option value="Rider">Rider Verification / Support</option>
                    <option value="Partnership">NGO / Partnership</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Short subject (e.g. Rider approval delay)"
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Message *
                </label>
                <textarea
                  name="message"
                  rows="5"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Explain your query or issue in detail..."
                  className={`w-full border p-3 rounded-lg text-sm focus:outline-none ${
                    errors.message ? "border-red-400" : "border-gray-300 focus:border-green-500"
                  }`}
                />
                {errors.message && (
                  <p className="text-xs text-red-500 mt-1">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-md transition"
              >
                {submitting ? "Sending Message..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 3. FAQ Section */}
      <section className="py-14 px-4 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {faqs.map((item, idx) => (
              <div
                key={idx}
                className="bg-gray-50 border border-gray-100 rounded-2xl p-5"
              >
                <h3 className="font-bold text-gray-900 text-sm mb-2">
                  {item.q}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContactPage;