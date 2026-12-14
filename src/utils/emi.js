export const LOAN_LIMITS = {
  minAmount: 1000,
  maxAmount: 1000000000,
  sliderMaxAmount: 20000000,
  minRate: 0,
  maxRate: 100,
  sliderMaxRate: 30,
  minTenure: 1,
  maxYears: 30,
  maxMonths: 360,
};

export const LOAN_PRESETS = [
  { id: "home", label: "Home Loan", amount: "5000000", rate: "8.5", tenure: "20", unit: "years" },
  { id: "car", label: "Car Loan", amount: "1000000", rate: "9.25", tenure: "5", unit: "years" },
  { id: "personal", label: "Personal Loan", amount: "500000", rate: "12.5", tenure: "3", unit: "years" },
  { id: "education", label: "Education Loan", amount: "1500000", rate: "9.8", tenure: "7", unit: "years" },
];

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(value) {
  if (!Number.isFinite(value)) return "₹0";
  return inrFormatter.format(Math.round(value));
}

export function formatCompactINR(value) {
  if (!Number.isFinite(value) || value <= 0) return "₹0";
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(value % 10000000 === 0 ? 0 : 2)} Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)} L`;
  }
  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`;
  }
  return formatINR(value);
}

export function validateLoanInputs({ amount, annualRate, tenure, tenureUnit }) {
  const errors = {};
  const principal = Number(amount);
  const rate = Number(annualRate);
  const duration = Number(tenure);

  if (String(amount).trim() === "" || !Number.isFinite(principal) || principal <= 0) {
    errors.amount = "Enter a loan amount greater than ₹0.";
  } else if (principal < LOAN_LIMITS.minAmount) {
    errors.amount = `Minimum loan amount is ${formatINR(LOAN_LIMITS.minAmount)}.`;
  } else if (principal > LOAN_LIMITS.maxAmount) {
    errors.amount = "Loan amount must be ₹1,00,00,00,000 (₹100 Cr) or less.";
  }

  if (String(annualRate).trim() === "" || !Number.isFinite(rate) || rate < LOAN_LIMITS.minRate) {
    errors.rate = "Enter a valid interest rate (0% or more).";
  } else if (rate > LOAN_LIMITS.maxRate) {
    errors.rate = "Interest rate cannot exceed 100%.";
  }

  const maxDuration = tenureUnit === "years" ? LOAN_LIMITS.maxYears : LOAN_LIMITS.maxMonths;
  if (String(tenure).trim() === "" || !Number.isInteger(duration) || duration <= 0) {
    errors.tenure = "Enter a whole number greater than 0.";
  } else if (duration > maxDuration) {
    errors.tenure =
      tenureUnit === "years"
        ? `Tenure cannot exceed ${LOAN_LIMITS.maxYears} years.`
        : `Tenure cannot exceed ${LOAN_LIMITS.maxMonths} months.`;
  }

  return errors;
}

export function calculateEmi({ principal, annualRate, months }) {
  const monthlyRate = annualRate / 12 / 100;

  const emi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * (1 + monthlyRate) ** months) /
        ((1 + monthlyRate) ** months - 1);

  const totalPayment = emi * months;
  const totalInterest = Math.max(0, totalPayment - principal);
  const principalPercent = totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
  const interestPercent = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  return {
    emi,
    principal,
    totalPayment,
    totalInterest,
    principalPercent,
    interestPercent,
    months,
  };
}

export function generateAmortizationSchedule({ principal, annualRate, months }) {
  const monthlyRate = annualRate / 12 / 100;
  const { emi } = calculateEmi({ principal, annualRate, months });

  const monthly = [];
  const yearlyMap = new Map();
  let balance = principal;

  for (let month = 1; month <= months; month += 1) {
    const interest = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const principalPaid = month === months ? balance : Math.min(balance, emi - interest);
    const totalPaid = principalPaid + interest;
    const closingBalance = Math.max(0, balance - principalPaid);

    monthly.push({
      period: month,
      openingBalance: balance,
      emi: totalPaid,
      principal: principalPaid,
      interest,
      closingBalance,
    });

    const year = Math.ceil(month / 12);
    const existingYear = yearlyMap.get(year) || {
      period: year,
      openingBalance: balance,
      emi: 0,
      principal: 0,
      interest: 0,
      closingBalance,
    };

    existingYear.emi += totalPaid;
    existingYear.principal += principalPaid;
    existingYear.interest += interest;
    existingYear.closingBalance = closingBalance;
    yearlyMap.set(year, existingYear);

    balance = closingBalance;
  }

  return {
    monthly,
    yearly: Array.from(yearlyMap.values()),
  };
}
