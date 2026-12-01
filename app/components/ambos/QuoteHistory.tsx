// Historial de negociación de una cotización, compartido lender/borrower.
export const TERM_OPTIONS = [6, 9, 12, 18, 24];

export interface QuoteRound {
  id: string;
  authorRole: "LENDER" | "BORROWER";
  principalAmount: number | string;
  interestRate: number | string;
  amortizationTermMonths: number;
  message: string | null;
  createdAt: string;
}

export default function QuoteHistory({ rounds, viewer, isEs }: { rounds: QuoteRound[]; viewer: QuoteRound["authorRole"]; isEs: boolean }) {
  return (
    <ol className="m-0 flex max-h-[260px] list-none flex-col gap-2 overflow-y-auto p-0">
      {rounds.map((r) => {
        const mine = r.authorRole === viewer;
        const other = r.authorRole === "LENDER" ? (isEs ? "Prestamista" : "Lender") : (isEs ? "Prestatario" : "Borrower");
        return (
          <li key={r.id} className={`rounded-md border p-2.5 ${mine ? "border-rule bg-surface-2" : "border-accent/30 bg-accent-soft"}`}>
            <div className="flex justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">
              <span>{mine ? (isEs ? "Tú" : "You") : other}</span>
              <span>{new Date(r.createdAt).toLocaleDateString(isEs ? "es-MX" : "en-US")}</span>
            </div>
            <div className="mt-1 text-[13px] font-bold text-ink">
              ${Number(r.principalAmount).toLocaleString("en-US")} · {Number(r.interestRate)}% · {r.amortizationTermMonths} {isEs ? "meses" : "mo"}
            </div>
            {r.message && <p className="m-0 mt-1 whitespace-pre-wrap break-words text-[12px] text-ink-2">{r.message}</p>}
          </li>
        );
      })}
    </ol>
  );
}
