import React from "react";
import CalculatorPageShell from "@/components/website/calculators/CalculatorPageShell";
import LoanEmiCalculatorTool from "@/components/website/calculators/LoanEmiCalculatorTool";

export const metadata = {
  title: "Home Loan EMI Calculator India | Down Payment & Schedule | Mithi Tax",
  description:
    "Calculate your Home Loan EMI, down payment ratio, total interest, and 30-year amortization schedule. Includes Section 24(b) & 80C housing loan tax guidance.",
  keywords: [
    "Home Loan EMI Calculator",
    "Housing Loan Calculator India",
    "Home Loan Interest Calculator",
    "Section 24b Home Loan Tax Benefit",
    "Home Loan Down Payment Calculator",
  ],
};

export default function HomeLoanCalculatorPage() {
  return (
    <CalculatorPageShell
      eyebrow="HOUSING FINANCE & TAX"
      title="Home Loan EMI Calculator"
      highlightWord="Home Loan"
      description="Plan your home purchase with accurate monthly EMI estimates, down payment breakdown, total interest outgo, and an interactive repayment schedule up to 30 years."
      tool={<LoanEmiCalculatorTool variant="home-loan" />}
      guideTitle="How to Plan Your Home Loan EMI & Tax Savings"
      guideParagraphs={[
        "A Home Loan EMI Calculator helps homebuyers balance property price, down payment, interest rate, and tenure (up to 30 years) so monthly installments fit comfortably within household income.",
        "Beyond monthly affordability, Indian homebuyers can also factor in income tax deductions on principal repayment under Section 80C and home loan interest under Section 24(b) (under the Old Tax Regime).",
      ]}
      formulaLabel="Home Loan EMI Formula"
      formulaText="Loan Principal = Property Value − Down Payment   |   EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]"
      howToSteps={[
        "Enter the total Property Value in Indian Rupees (₹).",
        "Adjust your Down Payment amount (typically 15%–25% of property value).",
        "Set the Home Loan Interest Rate (e.g. 8.40%–9.25% p.a.) and Tenure (up to 30 years).",
        "Review your Monthly EMI, Principal-to-Interest split, and Year-by-Year balance schedule.",
      ]}
      examplesTitle="Home Loan EMI Example"
      examples={[
        {
          title: "₹60 Lakh Property with 20% Down Payment (20 Years)",
          scenario:
            "Suppose you buy a home worth ₹60,00,000 with a ₹12,00,000 down payment (Loan = ₹48,00,000) at 8.50% p.a. for 20 years.",
          result:
            "Monthly EMI: ₹41,656 | Total Interest: ₹51,97,324 | Total Payment: ₹99,97,324",
        },
      ]}
      keyPointsTitle="Key Home Loan & Tax Rules in India"
      keyPoints={[
        "Section 24(b) Interest Deduction: Claim up to ₹2,00,000 per financial year on interest for a self-occupied property (Old Regime).",
        "Section 80C Principal Deduction: Claim up to ₹1,50,000 per year on principal repayment, stamp duty, and registration charges (Old Regime).",
        "Down Payment Ratio: Banks usually finance 75%–90% of property value depending on loan ticket size (LTV norms).",
        "Prepayment Strategy: Paying even 1 extra EMI per year can cut a 20-year home loan by ~3–4 years.",
      ]}
      faqs={[
        {
          question: "How much down payment is required for a home loan in India?",
          answer:
            "Under RBI LTV guidelines, borrowers typically contribute 10% to 25% of the property's value as a down payment depending on the loan amount.",
        },
        {
          question: "Can I claim tax benefits on a home loan under the New Tax Regime?",
          answer:
            "Under the New Tax Regime, Section 24(b) and 80C deductions for self-occupied property are not available, though interest deduction on let-out property is permitted up to taxable rental income.",
        },
        {
          question: "Is a 20-year or 30-year tenure better?",
          answer:
            "A 30-year tenure reduces monthly EMI pressure, while a 15–20 year tenure dramatically lowers total interest paid. Many borrowers opt for a longer tenure and make annual prepayments.",
        },
        {
          question: "How can Mithi Tax assist homebuyers?",
          answer:
            "Mithi Tax helps with Income Tax Return filing, Section 24(b)/80C/54 capital gains exemptions, and TDS compliance (Form 26QB) on property purchases above ₹50 lakh.",
        },
      ]}
      relatedCalculators={[
        {
          href: "/calculators/emi",
          title: "General EMI Calculator",
          description: "Calculate monthly EMIs for personal, education, or business loans.",
        },
        {
          href: "/calculators/auto-loan",
          title: "Automobile Loan Calculator",
          description: "Estimate car and commercial vehicle EMIs with down payment.",
        },
        {
          href: "/calculators/income-tax",
          title: "Income Tax Calculator",
          description: "Compare Old vs New tax regime liability for FY 2025-26.",
        },
      ]}
    />
  );
}
