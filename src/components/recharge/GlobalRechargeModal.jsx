// src/components/GlobalRechargeModal.jsx
import { useDispatch, useSelector } from 'react-redux';
import { closeRechargeModal } from '@/redux/slice/uiSlice';
import RechargePackList from './RechargePackList';
import { X } from 'lucide-react';

const GlobalRechargeModal = () => {
  const dispatch = useDispatch();
  const { rechargeModalOpen } = useSelector((state) => state.ui);

  if (!rechargeModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recharge-modal-title"
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl animate-in fade-in zoom-in duration-200 sm:max-h-[calc(100dvh-2rem)] sm:p-6"
      >
        <button
          type="button"
          aria-label="Close recharge wallet"
          onClick={() => dispatch(closeRechargeModal())}
          className="absolute right-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-amber-600 sm:right-4 sm:top-4"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <RechargePackList />
      </div>
    </div>
  );
};

export default GlobalRechargeModal;
