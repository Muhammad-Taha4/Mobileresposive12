'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

function SignupContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectUrl = searchParams.get('redirect');
    const setAuth = useAuthStore(state => state.setAuth);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Always hit the Express backend directly — never a relative Next.js route
    const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        taxId: '',
        country: '',
        state: '',
        city: '',
        streetAddress: '',
        zipCode: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            toast.error("Passwords do not match.");
            return;
        }

        if (!formData.country || formData.country === 'Select a country') {
            toast.error("Please select a valid country");
            return;
        }

        setIsLoading(true);
        setError(null);
        console.log("Starting signup submission...", formData);
        try {
            const apiData = {
                username: formData.username,
                email: formData.email,
                phone: formData.phone,
                taxId: formData.taxId,
                password: formData.password,
                country: formData.country,
                state: formData.state,
                city: formData.city,
                streetAddress: formData.streetAddress,
                zipCode: formData.zipCode
            };

            // Hardcoded absolute URL — must match Express backend exactly
            const REGISTER_URL = 'http://localhost:5000/api/auth/signup';
            console.log("Sending API request to:", REGISTER_URL);

            const res = await fetch(REGISTER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(apiData)
            });

            console.log("Response status:", res.status);

            // Safety check: ensure the server sent JSON, not an HTML error page
            const contentType = res.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error(
                    `Server returned an invalid response (HTTP ${res.status}). ` +
                    `Expected JSON but got: ${contentType || 'unknown'}. ` +
                    `Check that the backend is running on port 5000 and the route POST /api/auth/register exists.`
                );
            }

            const data = await res.json();
            console.log("Response data:", data);

            if (res.ok && data.token) {
                toast.success("Account created successfully! Please log in.");
                router.push(redirectUrl ? `/login?redirect=${redirectUrl}` : '/login');
            } else {
                const msg = data.message || "Registration failed. Please try again.";
                setError(msg);
                toast.error(msg);
            }
        } catch (error: any) {
            console.error("Signup failed error:", error);
            const msg = error?.message?.includes('fetch')
                ? 'Cannot connect to server. Please ensure the backend is running on port 5000.'
                : (error?.message || 'An unexpected error occurred. Please try again.');
            setError(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="flex-1 w-full px-4 py-8 md:px-8 lg:px-12 flex justify-center bg-slate-50">
            <div className="w-full max-w-3xl flex flex-col gap-6">

                {/* Hero / Welcome Message */}
                <div className="text-center space-y-2 mb-2">
                    <h1 className="text-slate-900 text-3xl md:text-4xl font-bold leading-tight">Wholesale Account Application</h1>
                    <p className="text-slate-600 text-lg">Join our network of 5,000+ repair shops and retailers.</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden relative">
                    {/* Decorative Top Border */}
                    <div className="h-2 w-full bg-[#2ea4d5]"></div>

                    <div className="p-8">
                        <form className="space-y-5" onSubmit={handleSignup}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Username <span className="text-red-500">*</span></span>
                                    <input
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="biz_user123"
                                        type="text"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">User Email <span className="text-red-500">*</span></span>
                                    <input
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="purchasing@company.com"
                                        type="email"
                                        required
                                    />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">User Password <span className="text-red-500">*</span></span>
                                    <input
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="••••••••"
                                        type="password"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Confirm Password <span className="text-red-500">*</span></span>
                                    <input
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="••••••••"
                                        type="password"
                                        required
                                    />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Phone Number <span className="text-slate-400 font-normal">(Optional)</span></span>
                                    <input
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="(555) 123-4567"
                                        type="tel"
                                    />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Tax ID <span className="text-red-500">*</span></span>
                                    <input
                                        name="taxId"
                                        value={formData.taxId}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="XX-XXXXXXX"
                                        type="text"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Country <span className="text-red-500">*</span></span>
                                    <select
                                        name="country"
                                        value={formData.country}
                                        onChange={(e: any) => handleChange(e)}
                                        className="form-select w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4"
                                        required
                                    >
                                        <option value="">Select a country</option>
                                        <option value="United States">United States</option>
                                        <option value="Canada">Canada</option>
                                        <option value="United Kingdom">United Kingdom</option>
                                        <option value="Australia">Australia</option>
                                        <option value="Germany">Germany</option>
                                        <option value="France">France</option>
                                        <option value="Japan">Japan</option>
                                        <option value="China">China</option>
                                        <option value="India">India</option>
                                        <option value="Brazil">Brazil</option>
                                        <option value="Mexico">Mexico</option>
                                        <option value="South Africa">South Africa</option>
                                    </select>
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">State / Province <span className="text-red-500">*</span></span>
                                    <input
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="California"
                                        type="text"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Town / City <span className="text-red-500">*</span></span>
                                    <input
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="Los Angeles"
                                        type="text"
                                        required
                                    />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Street Address <span className="text-red-500">*</span></span>
                                    <input
                                        name="streetAddress"
                                        value={formData.streetAddress}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="123 Wholesale Blvd"
                                        type="text"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-slate-700 font-medium text-sm mb-1.5 block">Postcode / Zip <span className="text-red-500">*</span></span>
                                    <input
                                        name="zipCode"
                                        value={formData.zipCode}
                                        onChange={handleChange}
                                        className="form-input w-full rounded-xl border-slate-300 bg-slate-50 text-slate-900 focus:border-[#2ea4d5] focus:ring-[#2ea4d5] h-11 px-4 placeholder:text-slate-400"
                                        placeholder="90210"
                                        type="text"
                                        required
                                    />
                                </label>
                            </div>

                            <div className="pt-4">
                                <button
                                    disabled={isLoading}
                                    className="w-full flex justify-center items-center gap-2 bg-[#2ea4d5] hover:bg-[#2389b3] text-white font-bold rounded-xl h-12 transition-colors shadow-md shadow-[#2ea4d5]/20 disabled:opacity-70 disabled:cursor-not-allowed"
                                    type="submit"
                                >
                                    <span>{isLoading ? 'Submitting Application...' : 'Submit Application'}</span>
                                    {!isLoading && <span className="material-symbols-outlined text-sm">arrow_forward</span>}
                                </button>

                                {/* Inline Error Banner */}
                                {error && (
                                    <div className="mt-4 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                                        <span className="material-symbols-outlined text-red-500 text-[20px] mt-0.5 shrink-0">error</span>
                                        <div>
                                            <p className="text-sm font-semibold text-red-700">Registration Failed</p>
                                            <p className="text-sm text-red-600 mt-0.5">{error}</p>
                                        </div>
                                    </div>
                                )}

                                <p className="text-sm text-slate-500 text-center mt-4">
                                    Already have an account? <Link className="text-[#2ea4d5] font-bold hover:underline" href={redirectUrl ? `/login?redirect=${redirectUrl}` : '/login'}>Sign in here</Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>}>
            <SignupContent />
        </Suspense>
    );
}
