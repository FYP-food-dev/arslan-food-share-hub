import React, { useState } from "react";
import { submitFeedback } from "../../services/feedbackService";
import toast from "react-hot-toast";

const FeedbackForm = ({ donationId, recipientId, onClose, onSuccess }) => {
    const [rating, setRating] = useState(5);
    const [comments, setComments] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const payload = {
            recipient: recipientId,
            rating: parseInt(rating),
            comments: comments,
        };

        const result = await submitFeedback(donationId, payload);
        setLoading(false);

        if (result.success) {
            toast.success("Thank you for your feedback!");
            if (onSuccess) onSuccess();
            if (onClose) onClose();
        } else {
            toast.error(result.error?.error || "Failed to submit feedback.");
        }
    };

    return (
        // Modal Overlay
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            {/* Modal Box */}
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
                
                {/* Close Button */}
                <button 
                    onClick={onClose} 
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 font-bold text-xl"
                >
                    &times;
                </button>

                <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
                    Give Feedback
                </h2>

                <form onSubmit={handleSubmit}>
                    {/* Star Rating */}
                    <div className="mb-6 flex justify-center space-x-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                type="button"
                                key={star}
                                onClick={() => setRating(star)}
                                className={`text-4xl transition ${rating >= star ? "text-yellow-400" : "text-gray-300"}`}
                            >
                                ★
                            </button>
                        ))}
                    </div>

                    {/* Comments */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Comments (Optional)
                        </label>
                        <textarea
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            placeholder="Share your experience..."
                            rows="3"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                        ></textarea>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full font-bold py-3 rounded-lg transition ${
                            loading
                                ? "bg-green-300 cursor-not-allowed text-white"
                                : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                    >
                        {loading ? "Submitting..." : "Submit Feedback"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default FeedbackForm;