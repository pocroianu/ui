import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as UI from "../src/index.js";

const formatRon = (value: number) =>
  UI.formatCurrency(Math.round(value), "RON", "ro-RO", {
    maximumFractionDigits: 0,
  });

const BEATS = [
  {
    gross: 12000,
    period: "month" as const,
    note: "Standard gross salary breakdown",
    cursor: { x: 260, y: 175 },
  },
  {
    gross: 18000,
    period: "month" as const,
    note: "Preset jump rolls totals smoothly",
    cursor: { x: 185, y: 248 },
  },
  {
    gross: 18000,
    period: "year" as const,
    note: "Annualized taxes and take-home pay",
    cursor: { x: 355, y: 36 },
  },
  {
    gross: 10000,
    period: "month" as const,
    note: "Interactive controls stay live below",
    cursor: { x: 118, y: 248 },
  },
];

export function StageHero() {
  const reducedMotion = useReducedMotion();
  const [gross, setGross] = useState(12000);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const step = BEATS[beat];
    setGross(step.gross);
    setPeriod(step.period);

    const timer = window.setTimeout(() => {
      if (beat + 1 >= BEATS.length) {
        setPlaying(false);
        setBeat(0);
      } else {
        setBeat((b) => b + 1);
      }
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [playing, beat, reducedMotion]);

  const multiplier = period === "year" ? 12 : 1;
  const grossTotal = gross * multiplier;
  const cas = grossTotal * 0.25;
  const cass = grossTotal * 0.1;
  const taxable = grossTotal - cas - cass;
  const incomeTax = taxable * 0.1;
  const net = grossTotal - cas - cass - incomeTax;

  function yieldToUser() {
    if (playing) setPlaying(false);
  }

  return (
    <div
      className="stage-frame"
      onPointerDown={yieldToUser}
      onKeyDown={yieldToUser}
    >
      <AnimatePresence>
        {playing && !reducedMotion ? (
          <motion.div
            className="stage-cursor"
            initial={{ opacity: 0, x: BEATS[0].cursor.x, y: BEATS[0].cursor.y }}
            animate={{
              opacity: 1,
              x: BEATS[beat].cursor.x,
              y: BEATS[beat].cursor.y,
            }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            aria-hidden="true"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 2l13 7.5-5.6 1.6L7.5 17 3 2z"
                fill="currentColor"
                stroke="var(--pui-paper)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="stage-bar">
        <p className="stage-title">Salary preview</p>
        <UI.SegmentedControl
          label="Preview period"
          value={period}
          onChange={setPeriod}
          options={[
            { label: "Monthly", value: "month" },
            { label: "Annual", value: "year" },
          ]}
        />
      </div>

      <div className="stage-payoff">
        <span className="stage-payoff-label">
          Net take-home ({period === "year" ? "annual" : "monthly"})
        </span>
        <span className="stage-payoff-value">
          <UI.AnimatedNumber value={net} format={formatRon} />
        </span>
      </div>

      <div className="stage-stack">
        <UI.NumberSliderInput
          label="Gross salary"
          value={gross}
          onChange={setGross}
          min={4000}
          max={30000}
          step={500}
          suffix="RON"
          locale="ro-RO"
          presets={[8000, 12000, 18000, 25000]}
        />

        <UI.BreakdownBar
          label="Salary distribution"
          locale="ro-RO"
          format={formatRon}
          items={[
            { label: "Net salary", value: net },
            { label: "CAS pension", value: cas },
            { label: "CASS health", value: cass },
            { label: "Income tax", value: incomeTax },
          ]}
        />
      </div>

      <div className="stage-caption">
        <span>
          {playing ? BEATS[beat].note : "Built strictly from @pocroianu/ui primitives"}
        </span>
        {!reducedMotion ? (
          <UI.Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                setBeat(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? "Stop walkthrough" : "Play walkthrough"}
          </UI.Button>
        ) : null}
      </div>
    </div>
  );
}
