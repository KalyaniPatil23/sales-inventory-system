
import { useEffect, useState } from "react";
import {
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";

import {
  getPendingApprovals,
  approveSalesOrder,
  rejectSalesOrder,
} from "../../services/api/approvalService";

function getApiError(error, fallback) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return typeof detail === "string" ? detail : fallback;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Custom confirmation modal state
  const [confirmation, setConfirmation] = useState(null);
  const [dialogError, setDialogError] = useState("");

  // --------------------------------
  // Fetch pending approvals
  // --------------------------------
  useEffect(() => {
    let isMounted = true;

    const loadApprovals = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPendingApprovals();

        if (isMounted) {
          setApprovals(data.items || []);
          setTotal(data.total || 0);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            getApiError(
              err,
              "Unable to load pending approvals."
            )
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadApprovals();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // --------------------------------
  // Open confirmation modal
  // --------------------------------
  const handleDecision = (approval, decision) => {
    setDialogError("");

    setConfirmation({
      approval,
      decision,
    });
  };

  // --------------------------------
  // Close confirmation modal
  // --------------------------------
  const handleCloseConfirmation = () => {
    if (processingId !== null) return;

    setConfirmation(null);
    setDialogError("");
  };

  // --------------------------------
  // Confirm Approve / Reject
  // --------------------------------
  const handleConfirmDecision = async () => {
    if (!confirmation) return;

    const { approval, decision } = confirmation;

    const isApprove = decision === "approve";

    try {
      setProcessingId(approval.approval_id);
      setDialogError("");
      setError("");
      setSuccess("");

      if (isApprove) {
        await approveSalesOrder(approval.approval_id);

        setSuccess(
          `Order ${approval.order_number} approved successfully.`
        );
      } else {
        await rejectSalesOrder(approval.approval_id);

        setSuccess(
          `Order ${approval.order_number} rejected successfully.`
        );
      }

      setConfirmation(null);

      // Refresh pending approvals
      setRefreshKey((current) => current + 1);

    } catch (err) {
      setDialogError(
        getApiError(
          err,
          `Unable to ${decision} sales order.`
        )
      );
    } finally {
      setProcessingId(null);
    }
  };

  // --------------------------------
  // Refresh
  // --------------------------------
  const handleRefresh = () => {
    setSuccess("");
    setRefreshKey((current) => current + 1);
  };

  const isApprove = confirmation?.decision === "approve";

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Order Approvals
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review pending sales orders and make approval decisions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || processingId !== null}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARD */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <Clock size={25} />
          </div>

          <div>
            <p className="text-sm font-medium text-amber-700">
              Pending Approvals
            </p>

            <h2 className="mt-1 text-2xl font-bold text-amber-900">
              {total}
            </h2>
          </div>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* APPROVALS TABLE */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck size={19} className="text-indigo-600" />

            <h2 className="font-semibold text-slate-800">
              Pending Order Requests
            </h2>
          </div>

          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            {total} Pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Order Number</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Requested By</th>
                <th className="px-5 py-4">Requested At</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    Loading pending approvals...
                  </td>
                </tr>
              ) : approvals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <CheckCircle2
                        size={38}
                        className="text-emerald-500"
                      />

                      <p className="mt-3 font-semibold text-slate-700">
                        No pending approvals
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        All sales orders have been processed.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                approvals.map((approval) => {
                  const isProcessing =
                    processingId === approval.approval_id;

                  return (
                    <tr
                      key={approval.approval_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-indigo-600">
                        {approval.order_number}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {approval.customer_name || "-"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                        {formatCurrency(approval.total_amount)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {approval.requested_by || "-"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(approval.requested_at)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                          {approval.approval_status}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            type="button"
                            disabled={processingId !== null}
                            onClick={() =>
                              handleDecision(approval, "approve")
                            }
                            title="Approve order"
                            className="flex items-center gap-1 rounded-lg border border-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 size={15} />
                            {isProcessing ? "Processing..." : "Approve"}
                          </button>

                          <button
                            type="button"
                            disabled={processingId !== null}
                            onClick={() =>
                              handleDecision(approval, "reject")
                            }
                            title="Reject order"
                            className="flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircle size={15} />
                            Reject
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}

            </tbody>
          </table>
        </div>
      </section>

      {/* CUSTOM APPROVE / REJECT CONFIRMATION MODAL */}
      {confirmation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >

            {/* Modal Header */}
            <div className="flex items-start gap-4 px-6 pt-6">
              <div
                className={`rounded-xl p-3 ${
                  isApprove
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                <AlertTriangle size={26} />
              </div>

              <div>
                <h2
                  id="confirmation-title"
                  className="text-lg font-bold text-slate-800"
                >
                  {isApprove
                    ? "Approve Sales Order?"
                    : "Reject Sales Order?"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Please review the order before confirming your decision.
                </p>
              </div>
            </div>

            {/* Order Details */}
            <div className="mx-6 mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex justify-between gap-3 py-2">
                <span className="text-sm text-slate-500">
                  Order Number
                </span>

                <span className="text-sm font-semibold text-slate-800">
                  {confirmation.approval.order_number}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-t border-slate-200 py-2">
                <span className="text-sm text-slate-500">
                  Customer
                </span>

                <span className="text-sm font-semibold text-slate-800">
                  {confirmation.approval.customer_name}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-t border-slate-200 py-2">
                <span className="text-sm text-slate-500">
                  Order Amount
                </span>

                <span className="text-sm font-bold text-slate-800">
                  {formatCurrency(
                    confirmation.approval.total_amount
                  )}
                </span>
              </div>
            </div>

            {/* Decision Information */}
            <div className="px-6 pt-4">
              <p className="text-sm leading-6 text-slate-600">
                {isApprove
                  ? "Approving this order will confirm the sales order, release its stock reservation and deduct the ordered quantity from physical inventory."
                  : "Rejecting this order will release the reserved stock. Physical inventory will remain unchanged."}
              </p>
            </div>

            {/* Modal Error */}
            {dialogError && (
              <div className="mx-6 mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {dialogError}
              </div>
            )}

            {/* Modal Footer */}
            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 px-6 py-5">

              <button
                type="button"
                onClick={handleCloseConfirmation}
                disabled={processingId !== null}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDecision}
                disabled={processingId !== null}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  isApprove
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {processingId !== null ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {isApprove ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <XCircle size={17} />
                    )}

                    {isApprove ? "Yes, Approve" : "Yes, Reject"}
                  </>
                )}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
