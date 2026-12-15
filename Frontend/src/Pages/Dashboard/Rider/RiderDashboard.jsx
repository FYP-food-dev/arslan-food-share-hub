// import React, { useContext } from 'react';
// import { Link } from 'react-router-dom';
// import { AuthContext } from '../../../context/AuthProvider';
// import NotificationBell from '../../../components/notifications/NotificationBell';

// const RiderDashboard = () => {
//     const { user, logout } = useContext(AuthContext);
    

//     return (
//         <div className="min-h-screen bg-gray-100 p-8">
//             <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
                
//                 {/* Header Section */}
//                 <div className="flex justify-between items-center mb-6 border-b pb-4">
//                     <div>
//                         <h1 className="text-3xl font-bold text-gray-800">
//                             Rider Dashboard
//                         </h1>
//                         <p className="text-gray-600 mt-1">Welcome, {user?.username}!</p>
//                     </div>
//                     {/* Notification Bell */}
//                     <NotificationBell />
//                 </div>

//                 {/* Navigation Buttons */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
//                     <Link to="/rider/available-deliveries" className="p-4 bg-green-500 text-white rounded-lg text-center hover:bg-green-600 transition font-semibold shadow-md">
//                          Available Deliveries
//                     </Link>
                    
//                     <Link to="/rider/my-deliveries" className="p-4 bg-blue-500 text-white rounded-lg text-center hover:bg-blue-600 transition font-semibold shadow-md">
//                          My Deliveries
//                     </Link>
                    
//                     <Link to="/profile" className="p-4 bg-gray-500 text-white rounded-lg text-center hover:bg-gray-600 transition font-semibold shadow-md">
//                          My Profile
//                     </Link>

//                     <button onClick={logout} className="p-4 bg-red-500 text-white rounded-lg text-center hover:bg-red-600 transition font-semibold shadow-md">
//                          Logout
//                     </button>
//                 </div>

//             </div>
//         </div>
//     );
// };

// export default RiderDashboard;




import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthProvider';
import NotificationBell from '../../../components/notifications/NotificationBell';
import { GetRiderProfile, SubmitRiderForm } from '../../../services/profileservice'; // Apna path sahi check kar lein
import toast from 'react-hot-toast';

const RiderDashboard = () => {
    const { user, logout } = useContext(AuthContext);

    // --- RIDER APPROVAL STATES ---
    const [status, setStatus] = useState('LOADING'); // LOADING, NO_PROFILE, PENDING, APPROVED, REJECTED
    const [profileData, setProfileData] = useState(null);
    const [loadingBtn, setLoadingBtn] = useState(false);
    const [formData, setFormData] = useState({
        vehicle_type: 'Bike',
        vehicle_number: '',
        availability: true
    });

    // --- FETCH STATUS ON LOAD ---
    useEffect(() => {
        fetchProfileStatus();
    }, []);

    const fetchProfileStatus = async () => {
        setStatus('LOADING');
        const result = await GetRiderProfile();
        
        if (result.success) {
            if (result.data.exists) {
                setProfileData(result.data.profile);
                setStatus(result.data.profile.approval_status); 
            } else {
                setStatus('NO_PROFILE');
            }
        } else {
            setStatus('NO_PROFILE'); 
        }
    };

    // --- FORM SUBMIT ---
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setLoadingBtn(true);
        
        const result = await SubmitRiderForm(formData);
        
        if (result.success) {
            toast.success("Application submitted successfully! Waiting for admin approval.");
            fetchProfileStatus(); // Submit hone ke baad status update karein
        } else {
             // Agar object hai to stringify karein, warna direct message dikhayein
            const errorMsg = result.error?.detail || result.error?.vehicle_number || "Something went wrong.";
            alert("Error: " + errorMsg); 
        }
        setLoadingBtn(false);
    };

    // --- LOADING SCREEN ---
    if (status === 'LOADING') {
        return <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-gray-600">Loading...</div>;
    }

    // --- SCREEN 1: FORM (Agar profile nahi hai ya reject ho chuki hai) ---
    if (status === 'NO_PROFILE' || status === 'REJECTED') {
        return (
            <div className="min-h-screen bg-gray-100 p-8 flex justify-center items-center">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Become a Rider</h2>
                    
                    {status === 'REJECTED' && (
                        <p className="text-red-600 bg-red-50 p-3 rounded mb-4 text-sm border border-red-200">
                            <strong>Application Rejected:</strong> {profileData?.admin_remarks || "Invalid details provided."}
                        </p>
                    )}
                    
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div>
                            <label className="block font-semibold text-gray-700 mb-1">Vehicle Type</label>
                            <select 
                                value={formData.vehicle_type} 
                                onChange={(e) => setFormData({...formData, vehicle_type: e.target.value})}
                                className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:border-green-500"
                            >
                                <option value="Bike">Bike</option>
                                <option value="Car">Car</option>
                                <option value="Van">Van</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-semibold text-gray-700 mb-1">Vehicle Number</label>
                            <input 
                                type="text" 
                                required 
                                placeholder="e.g. LEA-1234"
                                value={formData.vehicle_number}
                                onChange={(e) => setFormData({...formData, vehicle_number: e.target.value})}
                                className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:border-green-500"
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={loadingBtn} 
                            className="w-full bg-green-600 text-white font-semibold p-3 rounded hover:bg-green-700 transition"
                        >
                            {loadingBtn ? 'Submitting...' : 'Submit Application'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // // --- SCREEN 2: PENDING (Jab admin approve nahi karta) ---
    // if (status === 'PENDING') {
    //     return (
    //         <div className="min-h-screen bg-gray-100 p-8 flex justify-center items-center">
    //             <div className="bg-yellow-50 border border-yellow-200 rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
    //                 <h2 className="text-2xl font-bold text-yellow-700 mb-2">Application Under Review ⏳</h2>
    //                 <p className="text-gray-700 mb-6">
    //                     Dear <strong>{profileData?.username}</strong>, aapki vehicle details ({profileData?.vehicle_number}) admin ko bhej di gayi hain. Verify hone ke baad aap deliveries le sakte hain.
    //                 </p>
    //                 <button 
    //                     onClick={fetchProfileStatus} 
    //                     className="bg-yellow-500 text-white font-semibold px-6 py-2 rounded hover:bg-yellow-600 transition"
    //                 >
    //                     Check Status Again
    //                 </button>
    //             </div>
    //         </div>
    //     );
    // }


        // --- SCREEN 2: PENDING (Bilkul Login Form Jaisa Design) ---
    if (status === 'PENDING') {
        return (
            <div className="min-h-screen bg-gray-50 flex justify-center items-center p-4">
                <div className="bg-white rounded-xl shadow-lg p-10 w-full max-w-md">
                    
                    <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
                        Verification Pending
                    </h2>
                    
                    <div className="text-center mb-8">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-50 mb-4">
                            <svg className="h-8 w-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            Assalam o Alaikum <strong>{profileData?.username}</strong>,<br/>
                            Aapki vehicle details (<span className="font-semibold text-gray-800">{profileData?.vehicle_number}</span>) admin ko review ke liye bhej di gayi hain. 
                            Approve hone ke baad aap deliveries accept kar sakte hain.
                        </p>
                    </div>

                    <button 
                        onClick={fetchProfileStatus} 
                        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition duration-200 shadow-md flex justify-center items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                        </svg>
                        Check Status Again
                    </button>
                    
                    <p className="text-xs text-center text-gray-400 mt-4">
                        Page refresh karne par status update ho jayega.
                    </p>
                </div>
            </div>
        );
    }

    // --- SCREEN 3: APPROVED (Aapka Original Dashboard) ---
    if (status === 'APPROVED') {
        return (
            <div className="min-h-screen bg-gray-100 p-8">
                <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
                    
                    {/* Header Section */}
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">
                                Rider Dashboard
                            </h1>
                            <p className="text-gray-600 mt-1">Welcome, {user?.username}!</p>
                        </div>
                        {/* Notification Bell */}
                        <NotificationBell />
                    </div>

                    {/* Navigation Buttons */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        <Link to="/rider/available-deliveries" className="p-4 bg-green-500 text-white rounded-lg text-center hover:bg-green-600 transition font-semibold shadow-md">
                             Available Deliveries
                        </Link>
                        
                        <Link to="/rider/my-deliveries" className="p-4 bg-blue-500 text-white rounded-lg text-center hover:bg-blue-600 transition font-semibold shadow-md">
                             My Deliveries
                        </Link>
                        
                        <Link to="/profile" className="p-4 bg-gray-500 text-white rounded-lg text-center hover:bg-gray-600 transition font-semibold shadow-md">
                             My Profile
                        </Link>

                        <button onClick={logout} className="p-4 bg-red-500 text-white rounded-lg text-center hover:bg-red-600 transition font-semibold shadow-md">
                             Logout
                        </button>
                    </div>

                </div>
            </div>
        );
    }

    return null;
};

export default RiderDashboard;