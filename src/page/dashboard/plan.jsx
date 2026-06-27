import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import UserPicker from '../../components/UserPicker';

function Toast({ msg, ok, onClose }) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${ok ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
      {ok
        ? <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        : <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>}
      {msg}
      <button type="button" onClick={onClose} className="ml-1 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

export default function AssignPlan() {
  const [selected, setSelected] = useState(null);
  const [plans, setPlans]       = useState([]);
  const [planId, setPlanId]     = useState('');
  const [interval, setInterval] = useState('month');
  const [days, setDays]         = useState('');
  const [loading, setLoading]   = useState(false);
  const [toast, setToast]       = useState(null);

  useEffect(() => {
    api.get('/plans?active=true')
      .then(d => setPlans(Array.isArray(d) ? d : d.data ?? []))
      .catch(() => {});
  }, []);

  const selectedPlan = plans.find(p => p.id === planId);
  const price = selectedPlan
    ? (interval === 'year' ? Number(selectedPlan.yearlyPrice) : Number(selectedPlan.monthlyPrice))
    : null;

  async function submit(e) {
    e.preventDefault();
    if (!selected || !planId) return;
    setLoading(true);
    try {
      const body = { userId: selected.id, planId, interval };
      if (days) body.days = Number(days);
      const res = await api.post('/support/users/plan', body);
      setToast({ msg: res.message ?? 'Plan assigned', ok: true });
      setPlanId(''); setDays('');
    } catch (err) {
      setToast({ msg: err.message, ok: false });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Assign Plan</h1>
        <p className="text-sm text-gray-500 mt-1">Subscribe a user to a plan — cost deducted from your wallet</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-3xl">
        <UserPicker selected={selected} onSelect={setSelected} />

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#6B21A8]/10 text-[#6B21A8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Plan Details</h3>
              <p className="text-xs text-gray-400 mt-0.5">Choose plan and billing interval</p>
            </div>
          </div>

          {selected && (
            <div className="flex items-center gap-2 bg-[#6B21A8]/5 border border-[#6B21A8]/15 rounded-xl px-4 py-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-[#6B21A8]/15 text-[#6B21A8] flex items-center justify-center text-xs font-semibold shrink-0">
                {selected.username?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{selected.username}</p>
                <p className="text-xs text-gray-400 truncate">{selected.email}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Plan</label>
              <select
                value={planId}
                onChange={e => setPlanId(e.target.value)}
                disabled={!selected}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors bg-white disabled:bg-gray-50"
              >
                <option value="">— choose a plan —</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Billing interval</label>
              <select
                value={interval}
                onChange={e => setInterval(e.target.value)}
                disabled={!selected}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors bg-white disabled:bg-gray-50"
              >
                <option value="month">Monthly</option>
                <option value="year">Yearly</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Custom days (optional)</label>
              <input
                type="number"
                min="1"
                placeholder="Leave blank to use interval"
                value={days}
                onChange={e => setDays(e.target.value)}
                disabled={!selected}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors disabled:bg-gray-50 disabled:text-gray-400"
              />
            </div>

            {price != null && (
              <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                <span className="text-xs text-gray-500">Cost from your wallet</span>
                <span className="text-sm font-bold text-[#6B21A8]">{price.toLocaleString()} DZD</span>
              </div>
            )}

            {!selected && (
              <p className="text-xs text-gray-400 italic">Select a user from the list to continue.</p>
            )}

            <button
              type="submit"
              disabled={!selected || !planId || loading}
              className="w-full py-2.5 rounded-xl bg-[#6B21A8] hover:bg-[#581c87] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? 'Processing…' : 'Assign Plan'}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast msg={toast.msg} ok={toast.ok} onClose={() => setToast(null)} />}
    </div>
  );
}
