import { Outlet } from 'react-router-dom';
import { LangSwitcher } from '../i18n/LangContext';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo + lang switcher */}
        <div className="flex flex-col items-center mb-8 relative">
          <div className="absolute inset-e-0 top-0">
            <LangSwitcher />
          </div>
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-4">
            <span className="text-xl font-bold text-[#6B21A8]">MD</span>
          </div>
          <p className="text-sm font-semibold text-gray-500">MD Support</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
