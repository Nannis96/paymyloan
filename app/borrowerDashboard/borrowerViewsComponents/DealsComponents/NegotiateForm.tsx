"use client";

import { useState } from "react";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { TERM_OPTIONS } from "@/app/components/ambos/QuoteHistory";

interface Props {
  dealId: string;
  quote: { id: string; principalAmount: number | string; interestRate: number | string; amortizationTermMonths: number };
  isEs: boolean;
  onCancel: () => void;
  onSent: () => void;
}

const field = "w-full rounded-[6px] border border-rule bg-white px-[10px] py-[7px] text-[13px] text-ink outline-none focus:border-accent";
const label = "flex flex-col gap-1 text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3";

// El Deudor indica las condiciones que estaría dispuesto a aceptar.
export default function NegotiateForm({ dealId, quote, isEs, onCancel, onSent }: Props) {
  const [amount, setAmount] = useState(String(Number(quote.principalAmount)));
  const [rate, setRate] = useState(String(Number(quote.interestRate)));
  const [term, setTerm] = useState(quote.amortizationTermMonths);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const terms = TERM_OPTIONS.includes(quote.amortizationTermMonths) ? TERM_OPTIONS : [...TERM_OPTIONS, quote.amortizationTermMonths].sort((a, b) => a - b);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await api(API_ROUTES.borrowers.negotiateQuote(dealId, quote.id), {
        method: "POST",
        body: JSON.stringify({ principalAmount: Number(amount), interestRate: Number(rate), amortizationTermMonths: term, message: message.trim() || undefined }),
      });
      onSent();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEs ? "Error de red" : "Network error");
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-2 flex flex-col gap-2 rounded-[8px] border border-accent/30 p-3">
      <p className="m-0 text-[12px] text-ink-2">
        {isEs
          ? "Indica las condiciones que aceptarías. Al enviarlas, este prestamista podrá ver la dirección completa de la propiedad."
          : "Enter the terms you would accept. Once sent, this lender will see the full property address."}
      </p>
      <label className={label}>
        {isEs ? "Monto (USD)" : "Amount (USD)"}
        <input type="number" required min="1" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} className={field} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>
          {isEs ? "Tasa (%)" : "Rate (%)"}
          <input type="number" required min="0" max="100" step="any" value={rate} onChange={(e) => setRate(e.target.value)} className={field} />
        </label>
        <label className={label}>
          {isEs ? "Plazo (meses)" : "Term (months)"}
          <select value={term} onChange={(e) => setTerm(Number(e.target.value))} className={field}>
            {terms.map((months) => <option key={months} value={months}>{months}</option>)}
          </select>
        </label>
      </div>
      <label className={label}>
        {isEs ? "Otros requisitos (opcional)" : "Other requirements (optional)"}
        <textarea value={message} maxLength={2000} onChange={(e) => setMessage(e.target.value)} className={`${field} h-[60px] resize-none`} />
      </label>
      {error && <p role="alert" className="m-0 text-[12px] text-crit">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="flex-1 rounded-[6px] border border-rule bg-white py-[8px] text-[12px] font-[700] text-ink-2">
          {isEs ? "Cancelar" : "Cancel"}
        </button>
        <button type="submit" disabled={sending} className="flex-1 rounded-[6px] bg-accent py-[8px] text-[12px] font-[700] text-white disabled:opacity-50">
          {sending ? "..." : isEs ? "Enviar condiciones" : "Send terms"}
        </button>
      </div>
    </form>
  );
}
