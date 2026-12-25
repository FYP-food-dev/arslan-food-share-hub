import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthProvider';
import NotificationBell from '../../../components/notifications/NotificationBell';
import { GetRiderProfile, SubmitRiderForm } from '../../../services/profileservice';
import { api } from '../../../services/api';
import toast from 'react-hot-toast';

const RiderDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    // --- RIDER APPROVAL STATES ---
    const [status, setStatus] = useState('LOADING'); // LOADING, NO_PROFILE, PENDING, APPROVED, REJECTED
    const [profileData, setProfileData] = useState(null);
    const [loadingBtn, setLoadingBtn] = useState(false);
    const [formData, setFormData] = useState({
        vehicle_type: 'Bike',
        vehicle_number: '',
        availability: true,
    });

    // --- DYNAMIC PROFILE PICTURE ---
    const [avatarUrl, setAvatarUrl] = useState(
        () => localStorage.getItem('profile_picture') || ''
    );

    // --- DELIVERIES DATA FOR APPROVED DASHBOARD ---
    const [deliveries, setDeliveries] = useState([]);
    const [loadingDeliveries, setLoadingDeliveries] = useState(false);

    const fetchProfileStatus = async () => {
        setStatus('LOADING');
        const result = await GetRiderProfile();

        if (result.success) {
            if (result.data.exists) {
                const prof = result.data.profile;
                setProfileData(prof);
                setStatus(prof.approval_status);

                // ✅ Profile picture sync
                if (prof.profile_picture) {
                    setAvatarUrl(prof.profile_picture);
                    localStorage.setItem('profile_picture', prof.profile_picture);
                }
            } else {
                setStatus('NO_PROFILE');
            }
        } else {
            setStatus('NO_PROFILE');
        }
    };

    const fetchDeliveries = async () => {
        try {
            setLoadingDeliveries(true);
            let res;
            try {
                res = await api.get('deliveries/my-deliveries/');
            } catch {
                try {
                    res = await api.get('deliveries/');
                } catch {
                    res = await api.get('donations/my-deliveries/');
                }
            }
            const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
            setDeliveries(data);
        } catch (error) {
            console.error('Error fetching rider deliveries:', error);
            setDeliveries([]);
        } finally {
            setLoadingDeliveries(false);
        }
    };

    useEffect(() => {
        fetchProfileStatus();

        // ✅ Profile page se update hone par refresh karein
        const handler = () => fetchProfileStatus();
        window.addEventListener('profile-updated', handler);
        return () => window.removeEventListener('profile-updated', handler);
    }, []);

    useEffect(() => {
        if (status === 'APPROVED') {
            fetchDeliveries();
        }
    }, [status]);

    // --- FORM SUBMIT ---
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setLoadingBtn(true);

        const result = await SubmitRiderForm(formData);

        if (result.success) {
            toast.success('Application submitted successfully! Waiting for admin approval.');
            fetchProfileStatus();
        } else {
            const errorMsg =
                result.error?.detail ||
                result.error?.vehicle_number ||
                'Something went wrong.';
            alert('Error: ' + errorMsg);
        }
        setLoadingBtn(false);
    };

    const handleLogout = () => {
        if (logout) logout();
        localStorage.removeItem('profile_picture');
        navigate('/');
    };

    // --- LOADING SCREEN ---
    if (status === 'LOADING') {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center text-sm font-medium text-slate-500">
                Loading Rider Portal...
            </div>
        );
    }

    // --- SCREEN 1: FORM (NO_PROFILE ya REJECTED) ---
    if (status === 'NO_PROFILE' || status === 'REJECTED') {
        return (
            <div className="min-h-screen bg-[#f8fafc] py-12 px-4 flex justify-center items-center font-sans">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 max-w-md w-full">
                    <div className="mb-6">
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
                            Rider Onboarding
                        </span>
                        <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
                            Become a Verified Rider
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Submit your vehicle details for administrator verification.
                        </p>
                    </div>

                    {status === 'REJECTED' && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-lg mb-5 text-sm">
                            <strong>Application Rejected:</strong>{' '}
                            {profileData?.admin_remarks || 'Invalid details provided.'}
                        </div>
                    )}

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                                Vehicle Type
                            </label>
                            <select
                                value={formData.vehicle_type}
                                onChange={(e) =>
                                    setFormData({ ...formData, vehicle_type: e.target.value })
                                }
                                className="w-full border border-slate-300 bg-white text-slate-800 text-sm p-2.5 rounded-md focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            >
                                <option value="Bike">Bike</option>
                                <option value="Car">Car</option>
                                <option value="Van">Van</option>
                                <option value="Rickshaw">Rickshaw</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                                Vehicle Number
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. LEA-1234"
                                value={formData.vehicle_number}
                                onChange={(e) =>
                                    setFormData({ ...formData, vehicle_number: e.target.value })
                                }
                                className="w-full border border-slate-300 text-sm p-2.5 rounded-md focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loadingBtn}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold p-2.5 rounded-md shadow-sm transition mt-2"
                        >
                            {loadingBtn ? 'Submitting Application...' : 'Submit Application'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // --- SCREEN 2: PENDING (Clean Under Review Screen) ---
    if (status === 'PENDING') {
        return (
            <div className="min-h-screen bg-[#f8fafc] py-12 px-4 flex justify-center items-center font-sans">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 max-w-md w-full">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Verification Pending
                            </h2>
                            <p className="text-xs text-slate-500">
                                Admin review in progress
                            </p>
                        </div>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        Assalam o Alaikum <strong className="text-slate-900">{profileData?.username || user?.username}</strong>,
                        your vehicle details (<span className="font-semibold text-slate-900">{profileData?.vehicle_number}</span>)
                        have been submitted for administrator review. Once approved, you will be able to accept deliveries.
                    </p>

                    <button
                        onClick={fetchProfileStatus}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 px-4 rounded-md transition shadow-sm flex justify-center items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Check Status Again
                    </button>

                    <p className="text-[11px] text-center text-slate-400 mt-3">
                        Refresh the page anytime to check your latest approval status.
                    </p>
                </div>
            </div>
        );
    }

    // --- SCREEN 3: APPROVED (Microsoft Fluent-Style Rider Portal) ---
    const totalDeliveries = deliveries.length;
    const inProgressCount = deliveries.filter((d) => {
        const s = (d.status || '').toLowerCase();
        return ['assigned', 'pickedup', 'intransit', 'claimed', 'in_progress'].includes(s);
    }).length;
    const completedCount = deliveries.filter((d) => {
        const s = (d.status || '').toLowerCase();
        return ['delivered', 'completed'].includes(s);
    }).length;
    const cancelledCount = deliveries.filter((d) => {
        const s = (d.status || '').toLowerCase();
        return ['cancelled', 'canceled'].includes(s);
    }).length;

    const recentDeliveries = [...deliveries].reverse().slice(0, 5);

    const getStatusBadge = (st) => {
        const s = (st || '').toLowerCase();
        if (['delivered', 'completed'].includes(s))
            return 'bg-blue-50 text-blue-700 border-blue-200';
        if (['assigned', 'pickedup', 'intransit', 'claimed', 'in_progress'].includes(s))
            return 'bg-amber-50 text-amber-700 border-amber-200';
        if (['cancelled', 'canceled'].includes(s))
            return 'bg-red-50 text-red-700 border-red-200';
        if (['unassigned', 'available'].includes(s))
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        return 'bg-slate-50 text-slate-600 border-slate-200';
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
            
            {/* 1. Top Bar */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link to="/" className="flex items-center gap-2.5">
                            <img
                                src="/logo.jpeg"
                                alt="Food Donation Logo"
                                className="h-11 w-11 object-contain rounded-xl shadow-sm"
                            />
                            <div className="leading-tight">
                                <span className="font-semibold text-slate-900 text-sm block">
                                    Food Donation
                                </span>
                                <span className="text-[11px] text-slate-500 block">
                                    Rider Portal
                                </span>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                            <Link to="/rider" className="text-slate-900 font-semibold">
                                Overview
                            </Link>
                            <Link to="/rider/available-deliveries" className="hover:text-slate-900 transition">
                                Available Deliveries
                            </Link>
                            <Link to="/rider/my-deliveries" className="hover:text-slate-900 transition">
                                My Deliveries
                            </Link>
                            <Link to="/profile" className="hover:text-slate-900 transition">
                                Profile
                            </Link>
                        </nav>

                        <div className="h-5 w-px bg-slate-200 hidden md:block" />

                        <NotificationBell />

                        {/* ✅ Dynamic Profile Picture / Initial */}
                        <div className="flex items-center gap-2.5 pl-2">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={profileData?.username || user?.username || 'Rider'}
                                    className="h-8 w-8 rounded-full object-cover border border-slate-200"
                                />
                            ) : (
                                <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center">
                                    {(profileData?.username || user?.username || 'R').charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="hidden sm:block text-left leading-tight">
                                <p className="text-xs font-semibold text-slate-800">
                                    {profileData?.username || user?.username || 'Rider'}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    {profileData?.email || user?.email || 'Verified Rider'}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="ml-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded-md bg-white hover:bg-red-50 transition"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Main Workspace */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                
                {/* Page Title Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                                Welcome back, {profileData?.username || user?.username || 'Rider'}
                            </h1>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Verified Rider
                            </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                            Track assigned pickups, complete deliveries, and manage your vehicle availability.
                        </p>
                    </div>

                    <Link
                        to="/rider/available-deliveries"
                        className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-md shadow-sm transition shrink-0"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Available Deliveries
                    </Link>
                </div>

                {/* Vehicle Verification Bar */}
                <div className="bg-white rounded-lg border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                    <div className="flex flex-wrap items-center gap-6 text-sm">
                        <div>
                            <span className="text-xs text-slate-500 block">Assigned Vehicle</span>
                            <span className="font-semibold text-slate-900">
                                {profileData?.vehicle_type || '—'} ({profileData?.vehicle_number || '—'})
                            </span>
                        </div>
                        <div className="h-8 w-px bg-slate-200 hidden sm:block" />
                        <div>
                            <span className="text-xs text-slate-500 block">Availability Status</span>
                            <span className="font-semibold text-emerald-700">
                                {profileData?.availability ? 'Available for Pickup' : 'Offline'}
                            </span>
                        </div>
                    </div>
                    <Link
                        to="/profile"
                        className="text-xs font-semibold text-slate-600 hover:text-emerald-700 hover:underline"
                    >
                        Update Vehicle Settings →
                    </Link>
                </div>

                {/* KPI Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                Total Deliveries
                            </span>
                            <span className="h-2 w-2 rounded-full bg-slate-400" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loadingDeliveries ? '—' : totalDeliveries}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">All assigned delivery records</p>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                In Progress
                            </span>
                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loadingDeliveries ? '—' : inProgressCount}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Picked up or in transit</p>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                Completed
                            </span>
                            <span className="h-2 w-2 rounded-full bg-blue-500" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loadingDeliveries ? '—' : completedCount}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Successfully delivered food</p>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                Cancelled
                            </span>
                            <span className="h-2 w-2 rounded-full bg-red-400" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loadingDeliveries ? '—' : cancelledCount}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Cancelled assignments</p>
                    </div>
                </div>

                {/* Quick Navigation Tiles */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link
                        to="/rider/available-deliveries"
                        className="bg-white p-4 rounded-lg border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition flex items-start gap-3.5 group"
                    >
                        <div className="h-10 w-10 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                                Available Deliveries
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Browse open pickup and drop requests ready to be accepted.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/rider/my-deliveries"
                        className="bg-white p-4 rounded-lg border border-slate-200 hover:border-slate-400 hover:shadow-sm transition flex items-start gap-3.5 group"
                    >
                        <div className="h-10 w-10 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                My Deliveries
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                View accepted tasks, complete deliveries, and check history.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/profile"
                        className="bg-white p-4 rounded-lg border border-slate-200 hover:border-slate-400 hover:shadow-sm transition flex items-start gap-3.5 group"
                    >
                        <div className="h-10 w-10 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Rider Profile
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Update vehicle details, number, and availability status.
                            </p>
                        </div>
                    </Link>
                </div>

                {/* Recent Deliveries Table */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Recent Deliveries
                            </h2>
                            <p className="text-xs text-slate-500">
                                Latest delivery tasks associated with your rider account
                            </p>
                        </div>
                        <Link
                            to="/rider/my-deliveries"
                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                        >
                            View all deliveries →
                        </Link>
                    </div>

                    {loadingDeliveries ? (
                        <div className="p-8 text-center text-sm text-slate-400">
                            Loading deliveries...
                        </div>
                    ) : recentDeliveries.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-slate-700">No deliveries yet</p>
                            <p className="text-xs text-slate-500 mt-1">
                                Check available deliveries to accept your first pickup task.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        <th className="py-3 px-6">Food Item</th>
                                        <th className="py-3 px-6">Receiver</th>
                                        <th className="py-3 px-6">Pickup / Drop</th>
                                        <th className="py-3 px-6">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 text-sm">
                                    {recentDeliveries.map((d) => {
                                        const foodItem =
                                            d.food_item ||
                                            d.food?.food_name ||
                                            d.donation?.food?.food_name ||
                                            'Food Item';
                                        const receiver =
                                            d.receiver_username ||
                                            (typeof d.receiver === 'string' ? d.receiver : d.receiver?.username) ||
                                            d.donation?.receiver?.username ||
                                            '—';
                                        const pickup =
                                            d.food_location ||
                                            d.pickup_address ||
                                            d.donation?.food?.address ||
                                            '—';
                                        const drop =
                                            d.drop_address ||
                                            d.receiver_address ||
                                            'Address not provided';

                                        return (
                                            <tr key={d.id} className="hover:bg-slate-50/70 transition">
                                                <td className="py-3.5 px-6">
                                                    <div className="font-medium text-slate-900">
                                                        {foodItem}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        Delivery #{d.id}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-6 text-slate-600">
                                                    {receiver}
                                                </td>
                                                <td className="py-3.5 px-6 text-xs text-slate-600">
                                                    <div className="max-w-xs truncate">
                                                        <span className="font-semibold text-slate-700">Pickup:</span>{' '}
                                                        {pickup}
                                                    </div>
                                                    <div className="max-w-xs truncate mt-0.5">
                                                        <span className="font-semibold text-slate-700">Drop:</span>{' '}
                                                        {drop}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-6">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${getStatusBadge(
                                                            d.status
                                                        )}`}
                                                    >
                                                        {d.status || 'Assigned'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
};

export default RiderDashboard;