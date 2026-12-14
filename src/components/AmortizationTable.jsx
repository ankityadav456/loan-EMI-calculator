import { useMemo, useState } from "react";
import { formatINR, generateAmortizationSchedule } from "../utils/emi";

export default function AmortizationTable({ principal, annualRate, months }) {
  const [view, setView] = useState("yearly");

  const schedule = useMemo(
    () => generateAmortizationSchedule({ principal, annualRate, months }),
    [principal, annualRate, months]
  );

  const rows = view === "yearly" ? schedule.yearly : schedule.monthly;

  return (
    <section className="amortization" aria-label="Amortization Schedule">
      <div className="amortization-header">
        <div>
          <h2>Repayment Schedule</h2>
          <p>See how each payment shifts from interest to principal over time.</p>
        </div>
        <div className="segmented-toggle" role="group" aria-label="Schedule granularity">
          <button
            type="button"
            className={view === "yearly" ? "is-active" : ""}
            onClick={() => setView("yearly")}
          >
            Yearly ({schedule.yearly.length})
          </button>
          <button
            type="button"
            className={view === "monthly" ? "is-active" : ""}
            onClick={() => setView("monthly")}
          >
            Monthly ({schedule.monthly.length})
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="schedule-table">
          <thead>
            <tr>
              <th>{view === "yearly" ? "Year" : "Month"}</th>
              <th>Principal</th>
              <th>Interest</th>
              <th>Total Paid</th>
              <th>Balance</th>
              <th aria-label="Principal vs Interest ratio">Split</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const principalShare = row.emi > 0 ? (row.principal / row.emi) * 100 : 100;
              return (
                <tr key={row.period}>
                  <td className="period-cell">
                    {view === "yearly" ? `Year ${row.period}` : `Mo ${row.period}`}
                  </td>
                  <td>{formatINR(row.principal)}</td>
                  <td>{formatINR(row.interest)}</td>
                  <td className="strong-cell">{formatINR(row.emi)}</td>
                  <td>{formatINR(row.closingBalance)}</td>
                  <td className="split-cell">
                    <div
                      className="mini-bar"
                      title={`Principal ${principalShare.toFixed(0)}% / Interest ${(100 - principalShare).toFixed(0)}%`}
                    >
                      <span
                        className="mini-bar-principal"
                        style={{ width: `${principalShare}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
