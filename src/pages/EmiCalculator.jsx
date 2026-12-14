import { useMemo, useState } from "react";
import AmortizationTable from "../components/AmortizationTable.jsx";
import DonutChart from "../components/DonutChart.jsx";
import { useAnimatedNumber } from "../hooks/useAnimatedNumber.js";
import {
  LOAN_LIMITS,
  LOAN_PRESETS,
  calculateEmi,
  formatCompactINR,
  formatINR,
  validateLoanInputs,
} from "../utils/emi.js";

function clampProgress(value, min, max) {
  if (!Number.isFinite(value) || max <= min) return 0;
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

export default function EmiCalculator({
  defaultAmount = "500000",
  defaultRate = "9.5",
  defaultTenure = "5",
  defaultTenureUnit = "years",
}) {
  const [amount, setAmount] = useState(String(defaultAmount));
  const [annualRate, setAnnualRate] = useState(String(defaultRate));
  const [tenure, setTenure] = useState(String(defaultTenure));
  const [tenureUnit, setTenureUnit] = useState(
    defaultTenureUnit === "months" ? "months" : "years"
  );
  const [showSchedule, setShowSchedule] = useState(false);
  const [copied, setCopied] = useState(false);

  const errors = useMemo(
    () => validateLoanInputs({ amount, annualRate, tenure, tenureUnit }),
    [amount, annualRate, tenure, tenureUnit]
  );

  const result = useMemo(() => {
    if (Object.keys(errors).length > 0) return null;

    const principal = Number(amount);
    const rate = Number(annualRate);
    const months = Number(tenure) * (tenureUnit === "years" ? 12 : 1);

    return calculateEmi({ principal, annualRate: rate, months });
  }, [amount, annualRate, tenure, tenureUnit, errors]);

  const activePresetId = useMemo(() => {
    const match = LOAN_PRESETS.find(
      (preset) =>
        preset.amount === amount &&
        preset.rate === annualRate &&
        preset.tenure === tenure &&
        preset.unit === tenureUnit
    );
    return match ? match.id : null;
  }, [amount, annualRate, tenure, tenureUnit]);

  const animatedEmi = useAnimatedNumber(result ? result.emi : 0);
  const animatedInterest = useAnimatedNumber(result ? result.totalInterest : 0);
  const animatedTotal = useAnimatedNumber(result ? result.totalPayment : 0);

  const handlePresetSelect = (preset) => {
    setAmount(preset.amount);
    setAnnualRate(preset.rate);
    setTenure(preset.tenure);
    setTenureUnit(preset.unit);
  };

  const handleTenureUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return;
    const numericTenure = Number(tenure);

    if (Number.isInteger(numericTenure) && numericTenure > 0) {
      const converted =
        nextUnit === "months"
          ? Math.min(LOAN_LIMITS.maxMonths, numericTenure * 12)
          : Math.min(LOAN_LIMITS.maxYears, Math.max(1, Math.round(numericTenure / 12)));
      setTenure(String(converted));
    }

    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmount(String(defaultAmount));
    setAnnualRate(String(defaultRate));
    setTenure(String(defaultTenure));
    setTenureUnit(defaultTenureUnit === "months" ? "months" : "years");
  };

  const handleCopySummary = async () => {
    if (!result || !navigator.clipboard) return;
    const summary = [
      `Loan Amount: ${formatINR(result.principal)}`,
      `Interest Rate: ${annualRate}% p.a.`,
      `Tenure: ${tenure} ${tenureUnit} (${result.months} months)`,
      `Monthly EMI: ${formatINR(result.emi)}`,
      `Total Interest: ${formatINR(result.totalInterest)}`,
      `Total Payment: ${formatINR(result.totalPayment)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      return;
    }
  };

  const numericAmount = Number(amount);
  const numericRate = Number(annualRate);
  const numericTenure = Number(tenure);
  const maxTenure = tenureUnit === "years" ? LOAN_LIMITS.maxYears : LOAN_LIMITS.maxMonths;

  const amountProgress = clampProgress(numericAmount, 10000, LOAN_LIMITS.sliderMaxAmount);
  const rateProgress = clampProgress(numericRate, 0, LOAN_LIMITS.sliderMaxRate);
  const tenureProgress = clampProgress(numericTenure, 1, maxTenure);

  return (
    <main className="page">
      <section className="calculator" aria-labelledby="page-title">
        <header className="intro-row">
          <div className="intro">
            <h1 id="page-title">Loan EMI Calculator</h1>
            <p>
              Calculate your monthly instalment, total interest, and repayment schedule.
            </p>
          </div>
          <button type="button" className="reset-btn" onClick={handleReset} title="Reset to defaults">
            Reset
          </button>
        </header>

        <div className="presets" role="group" aria-label="Quick loan presets">
          <span className="presets-label">Presets:</span>
          {LOAN_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-pill ${activePresetId === preset.id ? "is-active" : ""}`}
              onClick={() => handlePresetSelect(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="content">
          <form className="form" onSubmit={(event) => event.preventDefault()} noValidate>
            <div className="field">
              <div className="field-header">
                <label htmlFor="amount">Loan amount</label>
                <span className="field-badge">
                  {Number.isFinite(numericAmount) && numericAmount > 0
                    ? formatCompactINR(numericAmount)
                    : "—"}
                </span>
              </div>
              <div className={`input-group ${errors.amount ? "has-error" : ""}`}>
                <span className="input-affix" aria-hidden="true">₹</span>
                <input
                  id="amount"
                  type="number"
                  min={LOAN_LIMITS.minAmount}
                  max={LOAN_LIMITS.maxAmount}
                  step="1000"
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? "amount-error" : undefined}
                />
              </div>
              <input
                type="range"
                aria-label="Loan amount slider"
                className="range-slider"
                min={10000}
                max={LOAN_LIMITS.sliderMaxAmount}
                step={10000}
                value={
                  Number.isFinite(numericAmount)
                    ? Math.min(LOAN_LIMITS.sliderMaxAmount, Math.max(10000, numericAmount))
                    : 10000
                }
                style={{ "--progress": `${amountProgress}%` }}
                onChange={(event) => setAmount(event.target.value)}
              />
              <div className="range-labels">
                <span>₹10K</span>
                <span>₹2 Cr</span>
              </div>
              {errors.amount && (
                <small className="error" id="amount-error" role="alert">
                  {errors.amount}
                </small>
              )}
            </div>

            <div className="field">
              <div className="field-header">
                <label htmlFor="rate">Annual interest rate</label>
                <span className="field-badge">
                  {Number.isFinite(numericRate) && numericRate >= 0 ? `${numericRate}% p.a.` : "—"}
                </span>
              </div>
              <div className={`input-group ${errors.rate ? "has-error" : ""}`}>
                <input
                  id="rate"
                  type="number"
                  min={LOAN_LIMITS.minRate}
                  max={LOAN_LIMITS.maxRate}
                  step="0.05"
                  inputMode="decimal"
                  value={annualRate}
                  onChange={(event) => setAnnualRate(event.target.value)}
                  aria-invalid={Boolean(errors.rate)}
                  aria-describedby={errors.rate ? "rate-error" : undefined}
                />
                <span className="input-affix" aria-hidden="true">%</span>
              </div>
              <input
                type="range"
                aria-label="Interest rate slider"
                className="range-slider"
                min={0}
                max={LOAN_LIMITS.sliderMaxRate}
                step={0.1}
                value={
                  Number.isFinite(numericRate)
                    ? Math.min(LOAN_LIMITS.sliderMaxRate, Math.max(0, numericRate))
                    : 0
                }
                style={{ "--progress": `${rateProgress}%` }}
                onChange={(event) => setAnnualRate(event.target.value)}
              />
              <div className="range-labels">
                <span>0%</span>
                <span>30%</span>
              </div>
              {errors.rate && (
                <small className="error" id="rate-error" role="alert">
                  {errors.rate}
                </small>
              )}
            </div>

            <div className="field">
              <div className="field-header">
                <label htmlFor="tenure">Loan tenure</label>
                <span className="field-badge">
                  {Number.isInteger(numericTenure) && numericTenure > 0
                    ? `${tenureUnit === "years" ? numericTenure * 12 : numericTenure} months`
                    : "—"}
                </span>
              </div>
              <div className="tenure-control">
                <div className={`input-group ${errors.tenure ? "has-error" : ""}`}>
                  <input
                    id="tenure"
                    type="number"
                    min={LOAN_LIMITS.minTenure}
                    max={maxTenure}
                    step="1"
                    inputMode="numeric"
                    value={tenure}
                    onChange={(event) => setTenure(event.target.value)}
                    aria-invalid={Boolean(errors.tenure)}
                    aria-describedby={errors.tenure ? "tenure-error" : undefined}
                  />
                </div>
                <div className="unit-toggle" role="group" aria-label="Tenure unit">
                  <button
                    type="button"
                    className={tenureUnit === "years" ? "is-active" : ""}
                    onClick={() => handleTenureUnitChange("years")}
                  >
                    Yrs
                  </button>
                  <button
                    type="button"
                    className={tenureUnit === "months" ? "is-active" : ""}
                    onClick={() => handleTenureUnitChange("months")}
                  >
                    Mos
                  </button>
                </div>
              </div>
              <input
                type="range"
                aria-label="Loan tenure slider"
                className="range-slider"
                min={1}
                max={maxTenure}
                step={1}
                value={
                  Number.isFinite(numericTenure)
                    ? Math.min(maxTenure, Math.max(1, Math.round(numericTenure)))
                    : 1
                }
                style={{ "--progress": `${tenureProgress}%` }}
                onChange={(event) => setTenure(event.target.value)}
              />
              <div className="range-labels">
                <span>1 {tenureUnit === "years" ? "Yr" : "Mo"}</span>
                <span>{maxTenure} {tenureUnit === "years" ? "Yrs" : "Mos"}</span>
              </div>
              {errors.tenure && (
                <small className="error" id="tenure-error" role="alert">
                  {errors.tenure}
                </small>
              )}
            </div>
          </form>

          <aside className="results" aria-live="polite">
            <div className="results-top">
              <span className="result-label">YOUR MONTHLY EMI</span>
              {result && (
                <button
                  type="button"
                  className={`copy-btn ${copied ? "is-copied" : ""}`}
                  onClick={handleCopySummary}
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              )}
            </div>

            {result ? (
              <>
                <div className="emi">{formatINR(animatedEmi)}</div>

                <DonutChart
                  principalPercent={result.principalPercent}
                  interestPercent={result.interestPercent}
                />

                <div className="result-divider" />

                <div className="summary-list">
                  <div className="summary-row">
                    <span>Principal amount</span>
                    <strong>{formatINR(result.principal)}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Total interest</span>
                    <strong className="interest-highlight">{formatINR(animatedInterest)}</strong>
                  </div>
                  <div className="summary-row total-row">
                    <span>Total payable ({result.months} mos)</span>
                    <strong>{formatINR(animatedTotal)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="schedule-toggle-btn"
                  onClick={() => setShowSchedule((prev) => !prev)}
                  aria-expanded={showSchedule}
                >
                  {showSchedule ? "Hide Amortization Schedule" : "View Amortization Schedule"}
                </button>
              </>
            ) : (
              <div className="invalid-state">
                <p className="invalid-message">
                  Fix the highlighted fields to calculate your monthly EMI and interest breakdown.
                </p>
              </div>
            )}
          </aside>
        </div>

        {result && showSchedule && (
          <AmortizationTable
            principal={result.principal}
            annualRate={Number(annualRate)}
            months={result.months}
          />
        )}

        <footer className="calc-footer">
          <span>EMI = Equated Monthly Instalment (Reducing Balance Method)</span>
          <span>Illustrative estimate; actual lender terms may vary.</span>
        </footer>
      </section>
    </main>
  );
}
