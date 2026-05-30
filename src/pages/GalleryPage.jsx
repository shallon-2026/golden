// GalleryPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";

/* =========================================================
   PREMIUM ICON COMPONENT (Lucide CDN)
========================================================= */

const Icon = ({ name, size = 22 }) => (
  <img
    src={`https://unpkg.com/lucide-static@latest/icons/${name}.svg`}
    width={size}
    height={size}
    alt={name}
    style={{
      filter: "invert(1)",
      opacity: 0.85,
      transition: "0.3s ease",
    }}
  />
);

/* =========================================================
   RANDOMIZED IMAGE POOL
========================================================= */

const IMAGE_POOL = [
  { id: "1", url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500", category: "sky" },
  { id: "2", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500", category: "water" },
  { id: "3", url: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=500", category: "land" },
  { id: "4", url: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500", category: "land" },
  { id: "5", url: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=500", category: "water" },
  { id: "6", url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=500", category: "sky" },
  { id: "7", url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=500", category: "land" },
  { id: "8", url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=500", category: "water" },
  { id: "9", url: "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?w=500", category: "sky" },
];

const CATEGORIES = [
  { id: "sky", name: "Sky", icon: "cloud" },
  { id: "land", name: "Land", icon: "mountain" },
  { id: "water", name: "Water", icon: "waves" },
];

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function GalleryPage() {
  const { advanceStep } = useApp();

  const [images, setImages] = useState([]);
  const [placements, setPlacements] = useState({});
  const [selected, setSelected] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth <= 768);

    // Randomize 6 images every startup
    const shuffled = [...IMAGE_POOL]
      .sort(() => 0.5 - Math.random())
      .slice(0, 6);

    setImages(shuffled);
  }, []);

  const progress =
    (Object.keys(placements).length / images.length) * 100;

  const unplaced = useMemo(
    () => images.filter((img) => !placements[img.id]),
    [placements, images]
  );

  const handlePlace = (imgId, categoryId) => {
    const img = images.find((i) => i.id === imgId);
    if (!img) return;

    if (img.category === categoryId) {
      setPlacements((prev) => ({
        ...prev,
        [imgId]: categoryId,
      }));
    }

    setSelected(null);
  };

  const completed =
    images.length > 0 &&
    Object.keys(placements).length === images.length;

  return (
    <div style={page}>
      <div style={container}>
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={header}
        >
          <h1 style={title}>Premium Sorting Challenge</h1>
          <p style={subtitle}>
            Drag or tap to place each image correctly
          </p>

          <div style={progressWrapper}>
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              style={progressBar}
            />
          </div>
        </motion.div>

        {/* CATEGORIES */}
        <div style={categoryGrid}>
          {CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              selected={selected}
              onPlace={handlePlace}
              placements={placements}
              images={images}
            />
          ))}
        </div>

        {/* IMAGES */}
        <div style={imageGrid}>
          {unplaced.map((img) => (
            <ImageCard
              key={img.id}
              image={img}
              selected={selected}
              setSelected={setSelected}
            />
          ))}
        </div>

        {/* COMPLETION */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              style={completionCard}
            >
              <Icon name="trophy" size={40} />
              <h2>Perfectly Sorted!</h2>
              <button
                style={primaryBtn}
                onClick={() => advanceStep(4)}
              >
                Continue →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* =========================================================
   CATEGORY CARD
========================================================= */

function CategoryCard({
  category,
  selected,
  onPlace,
  placements,
  images,
}) {
  const dropped = Object.entries(placements)
    .filter(([_, catId]) => catId === category.id)
    .map(([imgId]) =>
      images.find((img) => img.id === imgId)
    );

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.03 }}
      onClick={() =>
        selected && onPlace(selected.id, category.id)
      }
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        const id = e.dataTransfer.getData("imgId");
        onPlace(id, category.id);
      }}
      style={categoryCard}
    >
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Icon name={category.icon} />
        <h3>{category.name}</h3>
      </div>

      <div style={previewRow}>
        {dropped.map((img) => (
          <motion.img
            key={img.id}
            src={img.url}
            style={previewImg}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

/* =========================================================
   IMAGE CARD
========================================================= */

function ImageCard({ image, selected, setSelected }) {
  const isSelected = selected?.id === image.id;

  return (
    <motion.div
      draggable
      tabIndex={0}
      onDragStart={(e) =>
        e.dataTransfer.setData("imgId", image.id)
      }
      onClick={() =>
        setSelected(isSelected ? null : image)
      }
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      style={{
        ...imageCard,
        border: isSelected
          ? "2px solid #facc15"
          : "2px solid transparent",
      }}
    >
      <img
        src={image.url}
        alt=""
        style={imageStyle}
      />
    </motion.div>
  );
}

/* =========================================================
   STYLES
========================================================= */

const page = {
  minHeight: "100vh",
  padding: "60px 20px",
  background:
    "linear-gradient(145deg,#052e16,#064e3b,#022c22)",
};

const container = {
  maxWidth: 1200,
  margin: "0 auto",
};

const header = {
  textAlign: "center",
  marginBottom: 50,
};

const title = {
  fontSize: "clamp(26px,5vw,40px)",
  fontWeight: 800,
  color: "white",
};

const subtitle = {
  opacity: 0.6,
  marginTop: 10,
};

const progressWrapper = {
  height: 6,
  background: "rgba(255,255,255,0.1)",
  borderRadius: 10,
  marginTop: 20,
  overflow: "hidden",
};

const progressBar = {
  height: "100%",
  background:
    "linear-gradient(to right,#facc15,#fbbf24)",
};

const categoryGrid = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit,minmax(250px,1fr))",
  gap: 30,
  marginBottom: 40,
};

const categoryCard = {
  padding: 25,
  borderRadius: 20,
  background: "rgba(255,255,255,0.06)",
  backdropFilter: "blur(14px)",
  cursor: "pointer",
};

const previewRow = {
  display: "flex",
  gap: 10,
  marginTop: 15,
};

const previewImg = {
  width: 60,
  height: 60,
  borderRadius: 12,
  objectFit: "cover",
};

const imageGrid = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit,minmax(160px,1fr))",
  gap: 25,
};

const imageCard = {
  borderRadius: 16,
  overflow: "hidden",
  background: "rgba(255,255,255,0.05)",
  cursor: "pointer",
  transition: "0.3s ease",
};

const imageStyle = {
  width: "100%",
  height: 180,
  objectFit: "cover",
};

const completionCard = {
  marginTop: 50,
  padding: 40,
  borderRadius: 24,
  background: "rgba(255,255,255,0.08)",
  textAlign: "center",
};

const primaryBtn = {
  marginTop: 20,
  padding: "12px 26px",
  borderRadius: 14,
  background: "#facc15",
  border: "none",
  fontWeight: 700,
  cursor: "pointer",
};