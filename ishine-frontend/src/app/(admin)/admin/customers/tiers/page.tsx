'use client';

const tiers = [
    { name: 'Bronze', icon: 'military_tech', color: 'text-amber-700 bg-amber-100 border-amber-200', discount: '5%', minSpend: '$0', description: 'Standard wholesale pricing for new accounts.', features: ['5% off MSRP', 'Standard shipping', 'Email support'] },
    { name: 'Silver', icon: 'workspace_premium', color: 'text-slate-500 bg-slate-100 border-slate-200', discount: '10%', minSpend: '$5,000', description: 'Enhanced pricing for established partners.', features: ['10% off MSRP', 'Priority shipping', 'Dedicated rep'] },
    { name: 'Gold', icon: 'stars', color: 'text-yellow-600 bg-yellow-100 border-yellow-200', discount: '15%', minSpend: '$20,000', description: 'Premium pricing for high-volume buyers.', features: ['15% off MSRP', 'Same-day shipping', 'Net-30 terms', 'API access'] },
    { name: 'Platinum', icon: 'diamond', color: 'text-blue-600 bg-blue-100 border-blue-200', discount: '20%', minSpend: '$50,000', description: 'VIP pricing for exclusive wholesale partners.', features: ['20% off MSRP', 'White glove shipping', 'Net-60 terms', 'Custom pricing', 'Dedicated warehouse'] },
];

export default function PricingTiersPage() {
    return (
        <div className="space-y-6 pb-20">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#2ea4d5]">workspace_premium</span>
                    Customer Pricing Tiers
                </h1>
                <p className="text-slate-500 mt-1">Manage wholesale pricing tiers for your B2B customers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {tiers.map((tier) => (
                    <div key={tier.name} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 shadow-sm hover:shadow-lg transition-shadow">
                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border w-fit font-bold text-sm ${tier.color}`}>
                            <span className="material-symbols-outlined text-[18px]">{tier.icon}</span>
                            {tier.name}
                        </div>
                        <div>
                            <p className="text-4xl font-black text-slate-900">{tier.discount}</p>
                            <p className="text-sm text-slate-500 font-medium">discount off MSRP</p>
                        </div>
                        <div className="border-t border-slate-100 pt-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Min. Spend / Year</p>
                            <p className="font-bold text-slate-700">{tier.minSpend}</p>
                        </div>
                        <p className="text-sm text-slate-500">{tier.description}</p>
                        <ul className="space-y-2 mt-auto">
                            {tier.features.map(f => (
                                <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                                    <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <button className="mt-2 w-full py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 hover:border-[#0B4182] hover:text-[#0B4182] transition">
                            Configure Tier
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
