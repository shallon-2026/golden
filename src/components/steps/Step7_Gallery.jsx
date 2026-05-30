import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../api/client";

/* ========================================================= */

function Step7_Gallery({ onNext }) {
  const [images, setImages] = useState([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState(null);

  /* Fetch images */
  useEffect(() => {
    async function load() {
      try {
        const res = await api.getImages();
        setImages(res.images || []);
      } catch {
        setImages([]);
      }
    }
    load();
  }, []);

  /* Auto slideshow */
  useEffect(() => {
    if (!images.length) return;
    const interval = setInterval(() => {
      setSlideIndex((i) => (i + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [images]);

  const activeSlide = images[slideIndex];

  return (
    <div style={page}>
      <div style={wrapper}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={header}
        >
          <h2 style={title}>Gallery</h2>
          <p style={subtitle}>
            A curated display of meaningful moments.
          </p>
        </motion.div>

        {/* SLIDESHOW SECTION */}
        {activeSlide && (
          <motion.div
            style={slideshowCard}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeSlide._id || slideIndex}
                src={activeSlide.url}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                style={slideImage}
                onClick={() => setModalIndex(slideIndex)}
              />
            </AnimatePresence>
          </motion.div>
        )}

        {/* STATIC GRID SECTION */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={grid}
        >
          {images.slice(0, 8).map((img, i) => (
            <motion.div
              key={img._id || i}
              whileHover={{ scale: 1.05 }}
              style={gridItem}
              onClick={() => setModalIndex(i)}
            >
              <img src={img.url} style={gridImage} />
            </motion.div>
          ))}
        </motion.div>

        {/* MODAL */}
        <AnimatePresence>
          {modalIndex !== null && images[modalIndex] && (
            <motion.div
              style={modalOverlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalIndex(null)}
            >
              <motion.div
                style={modalContent}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={images[modalIndex].url}
                  style={modalImage}
                />

                <p style={caption}>
                  {images[modalIndex].caption || "A golden memory"}
                </p>

                <div style={arrowRow}>
                  <button
                    style={arrowBtn}
                    onClick={() =>
                      setModalIndex(
                        (modalIndex - 1 + images.length) % images.length
                      )
                    }
                  >
                    ‹
                  </button>

                  <button
                    style={arrowBtn}
                    onClick={() =>
                      setModalIndex(
                        (modalIndex + 1) % images.length
                      )
                    }
                  >
                    ›
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continue */}
        <div style={footer}>
          <button style={primaryBtn} onClick={onNext}>
            Continue →
          </button>
        </div>

      </div>
    </div>
  );
}

export default Step7_Gallery;

/* =========================================================
   STYLES (Green / White / Gold System)
========================================================= */

const page = {
  minHeight: "100vh",
  background: "linear-gradient(135deg,#064e3b,#022c22)",
  padding: "60px 20px",
  color: "white",
};

const wrapper = {
  maxWidth: 1100,
  margin: "0 auto",
};

const header = { textAlign: "center", marginBottom: 40 };

const title = {
  fontSize: "clamp(28px,5vw,42px)",
  fontWeight: 700,
};

const subtitle = { opacity: 0.7, marginTop: 8 };

const slideshowCard = {
  borderRadius: 20,
  overflow: "hidden",
  marginBottom: 50,
  border: "2px solid rgba(250,204,21,0.5)",
};

const slideImage = {
  width: "100%",
  height: "400px",
  objectFit: "cover",
  cursor: "pointer",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
  gap: 20,
};

const gridItem = {
  borderRadius: 16,
  overflow: "hidden",
  cursor: "pointer",
  border: "1px solid rgba(250,204,21,0.3)",
};

const gridImage = {
  width: "100%",
  height: 200,
  objectFit: "cover",
};

const modalOverlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.85)",
  backdropFilter: "blur(6px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modalContent = {
  maxWidth: "90%",
  maxHeight: "90%",
  textAlign: "center",
};

const modalImage = {
  width: "100%",
  maxHeight: "60vh",
  objectFit: "contain",
  borderRadius: 14,
};

const caption = {
  marginTop: 20,
  fontSize: 16,
  opacity: 0.8,
};

const arrowRow = {
  display: "flex",
  justifyContent: "space-between",
  marginTop: 20,
};

const arrowBtn = {
  padding: "8px 14px",
  borderRadius: 10,
  border: "1px solid #facc15",
  background: "transparent",
  color: "#facc15",
  cursor: "pointer",
};

const footer = { marginTop: 50, textAlign: "center" };

const primaryBtn = {
  padding: "14px 28px",
  borderRadius: 18,
  border: "none",
  background: "linear-gradient(to right,#facc15,#fbbf24)",
  fontWeight: 700,
  cursor: "pointer",
};