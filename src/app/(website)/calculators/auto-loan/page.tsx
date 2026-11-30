import React from "react";
import CalculatorPageShell from "@/components/website/calculators/CalculatorPageShell";
import LoanEmiCalculatorTool from "@/components/website/calculators/LoanEmiCalculatorTool";

export const metadata = {
  title: "Automobile & Car Loan EMI Calculator India | Mithi Tax",
  description:
    "Calculate monthly EMI, down payment, total interest, and repayment schedule for new or used cars, two-wheelers, and commercial vehicles in India.",
  keywords: [
    "Automobile Loan Calculator",
    "Car Loan EMI Calculator India",
    "Vehicle Loan Calculator",
    "Two Wheeler Loan EMI",
    "Commercial Vehicle Loan EMI",
  ],
};

export default function AutoLoanCalculatorPage() {
  return (
    <CalculatorPageShell
      eyebrow="AUTOMOBILE & VEHICLE FINANCE"
      title="Automobile Loan EMI Calculator"
      highlightWord="Automobile Loan"
      description="Estimate monthly EMIs, down payment impact, and total interest for cars, bikes, or commercial vehicles across 1 to 7 year loan tenures."
      tool={<LoanEmiCalculatorTool variant="auto-loan" />}
      guideTitle="How an Automobile Loan Calculator Helps You"
      guideParagraphs={[
        "Before finalizing a car, two-wheeler, or commercial vehicle loan, knowing the exact monthly EMI prevents over-leveraging and lets you compare dealer vs. bank financing offers.",
        "Increasing your down payment or choosing a 3–5 year tenure instead of 7 years can save tens of thousands of rupees in interest over the life of the vehicle loan.",
      ]}
      formulaLabel="Vehicle Loan EMI Formula"
      formulaText="Loan Principal = Vehicle On-Road Price − Down Payment   |   EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]"
      howToSteps={[
        "Enter the Vehicle On-Road Price (including ex-showroom price, RTO registration, and insurance).",
        "Set your Down Payment or trade-in value.",
        "Adjust the Auto Loan Interest Rate (typically 8.5%–13% p.a.) and Tenure (1–7 years).",
        "Check your Monthly EMI, Total Interest, and Year-by-Year Repayment Schedule.",
      ]}
      examplesTitle="Car Loan EMI Example"
      examples={[
        {
          title: "₹12 Lakh Car with ₹2.4 Lakh Down Payment (5 Years)",
          scenario:
            "Suppose you purchase a car with an on-road price of ₹12,00,000, pay ₹2,40,000 down payment (Loan = ₹9,60,000) at 9.25% p.a. for 5 years.",
          result:
            "Monthly EMI: ₹20,045 | Total Interest: ₹2,42,672 | Total Payment: ₹12,02,672",
        },
      ]}
      keyPointsTitle="Key Automobile Loan & Business Tax Points"
      keyPoints={[
        "On-Road Price vs Ex-Showroom: Banks typically finance 80%–90% of the ex-showroom or on-road price depending on credit score.",
        "Shorter Tenure Advantage: Since vehicles depreciate quickly, a 3 to 5 year tenure avoids owing more than the car's resale value.",
        "Business Vehicle Depreciation: Businesses and professionals using a vehicle for business can claim depreciation (typically 15% under Income Tax) and loan interest.",
        "GST Input Credit Note: Input Tax Credit on passenger motor vehicles (up to 13 seats) is generally restricted under Section 17(5) unless used for specified purposes.",
      ]}
      faqs={[
        {
          question: "What is the typical tenure for an automobile loan in India?",
          answer:
            "Most banks and NBFCs offer car and commercial vehicle loans for 1 to 7 years (12 to 84 months), and two-wheeler loans for 1 to 4 years.",
        },
        {
          question: "Can a business claim tax deductions on a vehicle loan?",
          answer:
            "Yes, if the vehicle is registered and used for business purposes, the interest portion of the EMI and statutory depreciation on the asset are generally deductible under Income Tax.",
        },
        {
          question: "Should I make a higher down payment on a car loan?",
          answer:
            "Yes. A higher down payment (20%–30%) reduces your loan principal, lowers monthly EMIs, and minimizes interest cost on a depreciating asset.",
        },
        {
          question: "Can Mithi Tax help with business vehicle accounting & tax treatment?",
          answer:
            "Yes. Mithi Tax assists businesses and professionals with fixed asset schedules, depreciation calculations, and GST ITC eligibility reviews.",
        },
      ]}
      relatedCalculators={[
        {
          href: "/calculators/emi",
          title: "General EMI Calculator",
          description: "Calculate monthly EMIs for personal or business term loans.",
        },
        {
          href: "/calculators/home-loan",
          title: "Home Loan Calculator",
          description: "Plan housing loan EMIs with down payment and 30-year schedule.",
        },
        {
          href: "/calculators/gst",
          title: "GST Calculator",
          description: "Calculate GST inclusive & exclusive amounts across all tax slabs.",
        },
      ]}
    />
  );
}
