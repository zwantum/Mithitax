"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";

export type LoanCalculatorVariant = "emi" | "home-loan" | "auto-loan";

interface VariantPreset {
  heading: string;
  hasDownPayment: boolean;
  assetLabel: string;
  defaultAssetPrice: number;
  minAssetPrice: number;
  maxAssetPrice: number;
  stepAssetPrice: number;
  defaultDownPayment: number;
  defaultRate: number;
  minRate: number;
  maxRate: number;
  defaultTenureYears: number;
  maxTenureYears: number;
  ctaLabel: string;
}

const PRESETS: Record<LoanCalculatorVariant, VariantPreset> = {
  emi: {
    heading: "EMI Breakdown",
    hasDownPayment: false,
    assetLabel: "Loan Amount (₹)",
    defaultAssetPrice: 1000000,
    minAssetPrice: 50000,
    maxAssetPrice: 10000000,
    stepAssetPrice: 25000,
    defaultDownPayment: 0,
    defaultRate: 10.5,
    minRate: 5,
    maxRate: 24,
    defaultTenureYears: 5,
    maxTenureYears: 30,
    ctaLabel: "Consult on Loan & Tax Planning",
  },
  "home-loan": {
    heading: "Home Loan EMI Summary",
    hasDownPayment: true,
    assetLabel: "Property Value (₹)",
    defaultAssetPrice: 6000000,
    minAssetPrice: 500000,
    maxAssetPrice: 50000000,
    stepAssetPrice: 100000,
    defaultDownPayment: 1200000,
    defaultRate: 8.5,
    minRate: 6,
    maxRate: 16,
    defaultTenureYears: 20,
    maxTenureYears: 30,
    ctaLabel: "Get Home Loan Tax Advisory",
  },
  "auto-loan": {
    heading: "Automobile Loan EMI Summary",
    hasDownPayment: true,
    assetLabel: "Vehicle On-Road Price (₹)",
    defaultAssetPrice: 1200000,
    minAssetPrice: 100000,
    maxAssetPrice: 10000000,
    stepAssetPrice: 25000,
    defaultDownPayment: 240000,
    defaultRate: 9.25,
    minRate: 6,
    maxRate: 20,
    defaultTenureYears: 5,
    maxTenureYears: 7,
    ctaLabel: "Discuss Vehicle Tax Depreciation",
  },
};

interface YearlyRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export default function LoanEmiCalculatorTool({
  variant = "emi",
}: {
  variant?: LoanCalculatorVariant;
}) {
  const preset = PRESETS[variant];

  const [assetPrice, setAssetPrice] = useState<number>(preset.defaultAssetPrice);
  const [downPayment, setDownPayment] = useState<number>(preset.defaultDownPayment);
  const [annualRate, setAnnualRate] = useState<number>(preset.defaultRate);
  const [tenureYears, setTenureYears] = useState<number>(preset.defaultTenureYears);
  const [showSchedule, setShowSchedule] = useState<boolean>(false);

  const clampedDownPayment = preset.hasDownPayment
    ? Math.min(downPayment, Math.max(0, assetPrice - 10000))
    : 0;
  const principal = Math.max(0, assetPrice - clampedDownPayment);

  const { emi, totalInterest, totalPayment, schedule } = useMemo(() => {
    const months = Math.max(1, Math.round(tenureYears * 12));
    const r = annualRate / 12 / 100;

    let monthlyEmi = 0;
    if (principal > 0) {
      if (r === 0) {
        monthlyEmi = principal / months;
      } else {
        const factor = Math.pow(1 + r, months);
        monthlyEmi = (principal * r * factor) / (factor - 1);
      }
    }

    const totalPay = monthlyEmi * months;
    const totalInt = Math.max(0, totalPay - principal);

    // Build year-by-year amortization summary
    const yearlyRows: YearlyRow[] = [];
    let balance = principal;
    for (let yr = 1; yr <= tenureYears; yr++) {
      let yrPrincipal = 0;
      let yrInterest = 0;
      for (let m = 1; m <= 12; m++) {
        if (balance <= 0) break;
        const interestForMonth = balance * r;
        const principalForMonth = Math.min(balance, monthlyEmi - interestForMonth);
        yrInterest += interestForMonth;
        yrPrincipal += principalForMonth;
        balance = Math.max(0, balance - principalForMonth);
      }
      yearlyRows.push({
        year: yr,
        principalPaid: Math.round(yrPrincipal),
        interestPaid: Math.round(yrInterest),
        endingBalance: Math.round(balance),
      });
    }

    return {
      emi: Math.round(monthlyEmi),
      totalInterest: Math.round(totalInt),
      totalPayment: Math.round(totalPay),
      schedule: yearlyRows,
    };
  }, [principal, annualRate, tenureYears]);

  const principalPct =
    totalPayment > 0 ? Math.round((principal / totalPayment) * 100) : 100;
  const interestPct = 100 - principalPct;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_10px_34px_rgba(23,21,45,0.05)] p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Inputs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Asset Price / Loan Amount */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label
                htmlFor={`loan-amount-${variant}`}
                className="text-xs font-semibold text-brand-muted uppercase tracking-wider"
              >
                {preset.assetLabel}
              </label>
              <span className="text-sm font-semibold text-brand-purple">
                ₹{assetPrice.toLocaleString("en-IN")}
              </span>
            </div>
            <input
              id={`loan-amount-${variant}`}
              type="number"
              min={0}
              step={preset.stepAssetPrice}
              value={assetPrice}
              onChange={(e) =>
                setAssetPrice(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-base font-medium text-brand-text bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple mb-2"
            />
            <input
              type="range"
              min={preset.minAssetPrice}
              max={preset.maxAssetPrice}
              step={preset.stepAssetPrice}
              value={Math.min(preset.maxAssetPrice, Math.max(preset.minAssetPrice, assetPrice))}
              onChange={(e) => setAssetPrice(Number(e.target.value))}
              className="w-full accent-[#710ac6] cursor-pointer"
              aria-label={preset.assetLabel}
            />
          </div>

          {/* Optional Down Payment (Home Loan & Auto Loan) */}
          {preset.hasDownPayment && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label
                  htmlFor={`down-payment-${variant}`}
                  className="text-xs font-semibold text-brand-muted uppercase tracking-wider"
                >
                  Down Payment (₹)
                </label>
                <span className="text-sm font-semibold text-brand-purple">
                  ₹{clampedDownPayment.toLocaleString("en-IN")} (
                  {assetPrice > 0
                    ? Math.round((clampedDownPayment / assetPrice) * 100)
                    : 0}
                  %)
                </span>
              </div>
              <input
                id={`down-payment-${variant}`}
                type="number"
                min={0}
                max={Math.max(0, assetPrice - 10000)}
                step={10000}
                value={clampedDownPayment}
                onChange={(e) =>
                  setDownPayment(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-base font-medium text-brand-text bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple mb-2"
              />
              <input
                type="range"
                min={0}
                max={Math.max(10000, Math.round(assetPrice * 0.8))}
                step={10000}
                value={Math.min(Math.round(assetPrice * 0.8), clampedDownPayment)}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="w-full accent-[#710ac6] cursor-pointer"
                aria-label="Down Payment"
              />
            </div>
          )}

          {/* Interest Rate */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label
                htmlFor={`interest-rate-${variant}`}
                className="text-xs font-semibold text-brand-muted uppercase tracking-wider"
              >
                Interest Rate (p.a.)
              </label>
              <span className="text-sm font-semibold text-brand-purple">
                {annualRate.toFixed(2)}%
              </span>
            </div>
            <input
              id={`interest-rate-${variant}`}
              type="range"
              min={preset.minRate}
              max={preset.maxRate}
              step={0.1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full accent-[#710ac6] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-brand-muted mt-1">
              <span>{preset.minRate}%</span>
              <span>{((preset.minRate + preset.maxRate) / 2).toFixed(0)}%</span>
              <span>{preset.maxRate}%</span>
            </div>
          </div>

          {/* Loan Tenure */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label
                htmlFor={`loan-tenure-${variant}`}
                className="text-xs font-semibold text-brand-muted uppercase tracking-wider"
              >
                Loan Tenure
              </label>
              <span className="text-sm font-semibold text-brand-purple">
                {tenureYears} {tenureYears === 1 ? "Year" : "Years"} (
                {tenureYears * 12} Months)
              </span>
            </div>
            <input
              id={`loan-tenure-${variant}`}
              type="range"
              min={1}
              max={preset.maxTenureYears}
              step={1}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full accent-[#710ac6] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-brand-muted mt-1">
              <span>1 Year</span>
              <span>{Math.round(preset.maxTenureYears / 2)} Years</span>
              <span>{preset.maxTenureYears} Years</span>
            </div>
          </div>
        </div>

        {/* Right Summary Panel */}
        <div className="lg:col-span-5 bg-[#FAF9FD] rounded-2xl border border-slate-200/90 p-6 space-y-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-purple">
            {preset.heading}
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80">
            <div className="text-xs text-brand-muted mb-1">Monthly EMI</div>
            <div className="text-3xl font-bold text-brand-purple">
              ₹{emi.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center text-brand-muted">
              <span>Loan Principal</span>
              <span className="font-semibold text-brand-text">
                ₹{principal.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between items-center text-brand-muted">
              <span>Total Interest Payable</span>
              <span className="font-semibold text-brand-text">
                ₹{totalInterest.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
              <span className="text-sm font-semibold text-brand-text">
                Total Payment (Principal + Interest)
              </span>
              <span className="text-lg font-bold text-brand-text">
                ₹{totalPayment.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Visual Principal vs Interest Bar */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden flex">
              <div
                className="h-full bg-brand-purple transition-all"
                style={{ width: `${principalPct}%` }}
              />
              <div
                className="h-full bg-brand-lime transition-all"
                style={{ width: `${interestPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-medium text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-purple inline-block" />
                Principal ({principalPct}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-lime inline-block" />
                Interest ({interestPct}%)
              </span>
            </div>
          </div>

          <Link
            href="/contact"
            className="w-full py-3 px-5 rounded-full bg-brand-lime hover:bg-[#a6d812] text-brand-text font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span>{preset.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Collapsible Year-by-Year Amortization Table */}
      <div className="pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowSchedule((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-brand-purple hover:underline cursor-pointer"
        >
          {showSchedule ? (
            <>
              <ChevronUp className="w-4 h-4" />
              <span>Hide Year-by-Year Repayment Schedule</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              <span>View Year-by-Year Repayment Schedule ({tenureYears} Years)</span>
            </>
          )}
        </button>

        {showSchedule && (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200/80">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] uppercase font-semibold text-brand-muted">
                <tr>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Principal Paid</th>
                  <th className="py-3 px-4">Interest Paid</th>
                  <th className="py-3 px-4 text-right">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-brand-text">
                {schedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold">Year {row.year}</td>
                    <td className="py-2.5 px-4">
                      ₹{row.principalPaid.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-4">
                      ₹{row.interestPaid.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-4 text-right font-medium">
                      ₹{row.endingBalance.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
