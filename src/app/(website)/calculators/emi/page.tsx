import React from "react";
import CalculatorPageShell from "@/components/website/calculators/CalculatorPageShell";
import LoanEmiCalculatorTool from "@/components/website/calculators/LoanEmiCalculatorTool";

export const metadata = {
  title: "Free EMI Calculator Online India | Loan EMI & Interest | Mithi Tax",
  description:
    "Calculate monthly loan EMI, total interest payable, and year-by-year repayment schedule instantly for personal, business, home, or vehicle loans.",
  keywords: [
    "EMI Calculator India",
    "Loan EMI Calculator",
    "Monthly EMI Calculator",
    "Interest Amortization Calculator",
    "Business Loan EMI Calculator",
  ],
};

export default function EmiCalculatorPage() {
  return (
    <CalculatorPageShell
      eyebrow="LOAN & FINANCE PLANNING"
      title="Free Online EMI Calculator"
      highlightWord="EMI Calculator"
      description="Calculate your exact monthly Equated Monthly Installment (EMI), total interest payable, and year-by-year repayment schedule in seconds."
      tool={<LoanEmiCalculatorTool variant="emi" />}
      guideTitle="What is an EMI Calculator & How Does It Work?"
      guideParagraphs={[
        "An Equated Monthly Installment (EMI) Calculator helps individuals and business owners estimate fixed monthly loan repayments before applying for credit.",
        "By adjusting the loan principal, annual interest rate, and tenure, you can compare total interest outgo and plan your monthly cash flow with clarity.",
      ]}
      formulaLabel="Standard Reducing-Balance EMI Formula"
      formulaText="EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]   |   r = Annual Rate / (12 × 100),  n = Tenure in Months"
      howToSteps={[
        "Enter your Loan Amount (Principal) in Indian Rupees (₹).",
        "Set the Annual Interest Rate (%) offered by your bank or NBFC.",
        "Choose your preferred Loan Tenure in years to see monthly EMI and total interest.",
        "Expand the Year-by-Year Repayment Schedule to view annual principal vs. interest reduction.",
      ]}
      examplesTitle="EMI Calculation Example"
      examples={[
        {
          title: "₹10 Lakh Loan at 10.5% for 5 Years",
          scenario:
            "Suppose a business owner takes a ₹10,00,000 term loan at 10.50% p.a. reducing balance for 5 years (60 months).",
          result:
            "Monthly EMI: ₹21,494 | Total Interest: ₹2,89,634 | Total Repayment: ₹12,89,634",
        },
        {
          title: "Impact of Shorter Tenure (3 Years vs 5 Years)",
          scenario:
            "For the same ₹10,00,000 loan at 10.50% p.a. over 3 years (36 months) instead of 5 years:",
          result:
            "Monthly EMI: ₹32,502 | Total Interest: ₹1,70,088 (Saves ₹1,19,546 in interest)",
        },
      ]}
      keyPointsTitle="Key Loan & Repayment Insights"
      keyPoints={[
        "Reducing Balance Method: Most Indian banks compute EMI on a monthly reducing balance, meaning interest decreases as principal is repaid.",
        "Shorter Tenure Saves Interest: Higher monthly EMIs over a shorter duration significantly lower total interest payable.",
        "Prepayment Benefit: Making part-prepayments early in the loan tenure reduces principal faster and cuts interest.",
        "Business Loan Tax Deduction: Interest paid on loans used strictly for business purposes is generally deductible as a business expense.",
      ]}
      faqs={[
        {
          question: "How is monthly EMI calculated?",
          answer:
            "EMI is calculated using the reducing-balance formula EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1], where P is principal, r is monthly interest rate, and n is total months.",
        },
        {
          question: "Does EMI remain constant throughout the loan tenure?",
          answer:
            "For fixed-rate loans, EMI stays constant. For floating-rate loans, banks either adjust the tenure or the EMI when RBI repo rates change.",
        },
        {
          question: "Can I claim tax benefits on loan interest?",
          answer:
            "Yes, depending on loan type — home loan interest is eligible under Section 24(b), education loan under Section 80E, and business loan interest as a business expense.",
        },
        {
          question: "Can Mithi Tax help with CMA data and bank loan project reports?",
          answer:
            "Yes. Mithi Tax prepares Forecasted Financial Statements and Project Viability Reports (DPR) for MSME and business loan applications.",
        },
      ]}
      relatedCalculators={[
        {
          href: "/calculators/home-loan",
          title: "Home Loan Calculator",
          description: "Estimate housing loan EMIs with down payment & Section 24(b) insights.",
        },
        {
          href: "/calculators/auto-loan",
          title: "Automobile Loan Calculator",
          description: "Calculate car & two-wheeler loan EMIs with down payment.",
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
