// src/components/RechargePackList.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '@/redux/baseApi';
import { createRazorpayOrder, verifyRazorpayPayment, fetchWalletDetails } from '@/redux/slice/walletSlice';
import { closeRechargeModal } from '@/redux/slice/uiSlice';
import { toast } from 'react-toastify';
import { ChevronRight, Wallet } from 'lucide-react';

const formatRupees = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

const RechargePackList = () => {
  const dispatch = useDispatch();
  const { details } = useSelector((state) => state.wallet);
  const balance = details?.data?.balance || 0;
  const { user } = useSelector((state) => state.userAuth);
  const { astrologer } = useSelector((state) => state.astroAuth);
  const [packs, setPacks] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPacks() {
      try {
        const { data } = await api.get('/razorpay/wallet-recharge-bonuses', {
          signal: controller.signal,
        });
        if (data?.status !== true || !Array.isArray(data.data)) {
          throw new Error('Invalid recharge packs response');
        }
        if (!controller.signal.aborted) setPacks(data.data);
      } catch {
        if (!controller.signal.aborted) setLoadFailed(true);
      }
    }

    loadPacks();
    return () => controller.abort();
  }, [loadAttempt]);

  const handlePayment = async (amount, extraPercent) => {
    if (!window.Razorpay) {
      toast.error("Razorpay SDK not loaded.");
      return;
    }
    try {
      const orderData = await dispatch(createRazorpayOrder({ amount, extraPercent })).unwrap();
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Astrotring",
        description: "Wallet Recharge",
        order_id: orderData.order_id,
        handler: async function (response) {
          try {
            await dispatch(verifyRazorpayPayment({
              paymentData: {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              },
              amount,
              extraPercent
            })).unwrap();
            await dispatch(fetchWalletDetails()).unwrap();
            toast.success("Recharge Successful!");
            dispatch(closeRechargeModal());
          } catch {
            toast.error("Payment verification failed.");
          }
        },
        prefill: {
          name: user?.name || astrologer?.name || "",
          email: user?.email || astrologer?.email || "",
          contact: user?.mobile || astrologer?.mobile || "",
        },
        theme: { color: "#f59e0b" },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err?.message || "Payment initiation failed");
    }
  };

  return (
    <div>
      <div className="mb-5">
        <div className="pr-10">
          <h2 id="recharge-modal-title" className="text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
            Recharge wallet
          </h2>
          <p className="mt-1 text-sm text-slate-600">Choose a pack to continue to payment.</p>
        </div>
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-3">
          <Wallet aria-hidden="true" className="size-4 shrink-0 text-amber-800" />
          <span className="text-sm text-slate-700">Current balance</span>
          <span className="ml-auto font-semibold tabular-nums text-slate-950">{formatRupees(balance)}</span>
        </div>
      </div>
      {loadFailed && (
        <div className="flex items-center gap-3 text-sm">
          <p role="alert" className="text-red-600">Unable to load recharge packs.</p>
          <button
            type="button"
            className="font-medium text-amber-800 underline"
            onClick={() => {
              setLoadFailed(false);
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      {!loadFailed && packs === null && (
        <p role="status" className="text-sm text-gray-500">Loading recharge packs…</p>
      )}
      {packs?.length === 0 && (
        <p role="status" className="text-sm text-gray-500">No recharge packs available.</p>
      )}
      {packs?.length > 0 && (
        <div className="space-y-2">
          <div aria-hidden="true" className="grid grid-cols-[1fr_1fr_1.15fr_1rem] gap-2 px-3.5 pb-1 text-xs font-medium text-slate-600 sm:px-4">
            <span>You pay</span>
            <span>Bonus</span>
            <span>Wallet gets</span>
          </div>
          {packs.map((pack) => (
            <button
              type="button"
              key={pack.amount}
              onClick={() => handlePayment(pack.amount, pack.bonus_percent)}
              aria-label={`Pay ${formatRupees(pack.amount)}, get ${formatRupees(pack.credited_amount)} in your wallet, including a ${formatRupees(pack.bonus_amount)} bonus (${pack.bonus_percent}%)`}
              className="group grid w-full cursor-pointer grid-cols-[1fr_1fr_1.15fr_1rem] items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left tabular-nums transition-colors hover:border-amber-400 hover:bg-amber-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:px-4"
            >
              <span className="text-base font-semibold text-slate-950 sm:text-lg">{formatRupees(pack.amount)}</span>
              <span className="flex flex-col items-start gap-0.5">
                <span className="text-sm font-semibold text-emerald-700">+{formatRupees(pack.bonus_amount)}</span>
                <span className="text-xs text-slate-600">{pack.bonus_percent}% extra</span>
              </span>
              <span className="text-base font-semibold text-slate-950 sm:text-lg">{formatRupees(pack.credited_amount)}</span>
              <ChevronRight aria-hidden="true" className="size-4 text-slate-400 group-hover:text-amber-800" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default RechargePackList;
