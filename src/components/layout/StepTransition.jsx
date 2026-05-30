import React from "react";
import { motion } from "framer-motion";

const variants = {
  initial: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 120 : -120,
    scale: 0.98,
    filter: "blur(10px)",
  }),
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1], // cinematic ease
    },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction > 0 ? -120 : 120,
    scale: 0.98,
    filter: "blur(10px)",
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function StepTransition({ children, direction }) {
  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ width: "100%" }}
    >
      {children}
    </motion.div>
  );
}