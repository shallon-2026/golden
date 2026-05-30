import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import StepTransition from "./StepTransition";

import Step7_Gallery from "./Step7_Gallery";
import Step8_Quotes from "./Step8_Quotes";
import Step9_Wishes from "./Step9_Wishes";
import Step11_Farewell from "./Step11_Farewell";

export default function StepController() {
  const [step, setStep] = useState(7);
  const [direction, setDirection] = useState(1);

  const next = () => {
    setDirection(1);
    setStep((prev) => prev + 1);
  };

  const prev = () => {
    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const renderStep = () => {
    switch (step) {
      case 7:
        return <Step7_Gallery onNext={next} />;
      case 8:
        return <Step8_Quotes onNext={next} />;
      case 9:
        return <Step9_Wishes onNext={next} />;
      case 11:
        return <Step11_Farewell onNext={() => console.log("End")} />;
      default:
        return <Step7_Gallery onNext={next} />;
    }
  };

  return (
    <div className="min-h-screen overflow-hidden">
      <AnimatePresence mode="wait" custom={direction}>
        <StepTransition key={step} direction={direction}>
          {renderStep()}
        </StepTransition>
      </AnimatePresence>
    </div>
  );
}