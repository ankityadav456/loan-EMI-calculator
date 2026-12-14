# Loan EMI Calculator (React + Web Component)

An interactive, animated **Loan EMI Calculator** built with React and Vite, also packaged as a standard **Custom Element (`<emi-calculator>`)** using Shadow DOM.

## Features

- **Real-time EMI & Interest Calculation**: Uses the reducing-balance EMI formula with accurate handling of `0%` interest edge cases.
- **Synchronized Inputs & Range Sliders**: Adjust Loan Amount (`₹1,000` – `₹100 Cr`), Annual Interest Rate (`0%` – `100%`), and Tenure (`Years` / `Months`) via numeric inputs or interactive sliders.
- **Smart Unit Conversion**: Switching between `Years` and `Months` automatically converts the tenure value while clamping to valid bounds (`1–30 years` / `1–360 months`).
- **Quick Loan Presets**: One-click presets for *Home Loan*, *Car Loan*, *Personal Loan*, and *Education Loan*.
- **Animated Results & SVG Donut Chart**: Smooth `requestAnimationFrame` number interpolation (respecting `prefers-reduced-motion`) and an interactive Principal vs. Interest breakdown ring chart.
- **Amortization Schedule**: Expandable Yearly / Monthly repayment table showing principal, interest, total paid, closing balance, and per-period split bars.
- **Input Validation & Accessibility**: Inline validation with `aria-invalid`, `aria-describedby`, `role="alert"`, and `aria-live="polite"` announcements.
- **Web Component Support**: Registers `<emi-calculator>` via `customElements.define` with Shadow DOM style encapsulation.

## EMI Formula

$$\text{EMI} = P \times r \times \frac{(1 + r)^n}{(1 + r)^n - 1}$$

Where:
- $P$ = Principal loan amount
- $r$ = Monthly interest rate ($\frac{\text{annualRate}}{12 \times 100}$)
- $n$ = Loan tenure in months (when $r = 0$, $\text{EMI} = \frac{P}{n}$)

## Project Structure

```text
src/
├── pages/
│   └── EmiCalculator.jsx       # Main calculator page component
├── components/
│   ├── AmortizationTable.jsx   # Yearly / Monthly repayment breakdown table
│   └── DonutChart.jsx          # Animated SVG Principal vs. Interest chart
├── hooks/
│   └── useAnimatedNumber.js    # Smooth rAF number interpolation hook
├── utils/
│   └── emi.js                  # Validation, EMI math, amortization & INR formatting
├── App.jsx                     # Root app rendering EmiCalculator
├── web-component.jsx           # <emi-calculator> Custom Element wrapper (Shadow DOM)
├── index.css                   # Responsive styles, slider & chart animations
└── main.jsx                    # App entry point & custom element registration
```

## Getting Started

```bash
npm install
npm run dev
```

### Build & Lint

```bash
npm run lint
npm run build
```

## Using as a Web Component

Once `registerEmiCalculator()` is called, you can embed it anywhere in HTML:

```html
<emi-calculator
  default-amount="1000000"
  default-rate="8.75"
  default-tenure="10"
  default-tenure-unit="years"
></emi-calculator>
```
