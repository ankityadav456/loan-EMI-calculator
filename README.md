# Loan EMI Calculator

A responsive Loan EMI Calculator built with React and Vite.

## EMI Formula

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

Where:
- P = Loan amount
- r = Monthly interest rate
- n = Loan tenure in months

For 0% interest: EMI = P / n.

## Features
- Monthly EMI and total interest calculation
- Loan amount, interest rate, and tenure inputs
- Interactive sliders
- Quick loan presets
- Principal vs. interest chart
- Monthly and yearly repayment schedule
- Input validation
- Custom Web Component support

## Tech Stack
React.js, JavaScript, CSS, Vite, Web Components.

## Getting Started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
