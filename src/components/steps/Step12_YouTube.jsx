import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../api/client";
import toast from "react-hot-toast";

/* =========================================================
   LUCIDE CDN ICONS
========================================================= */
const lucide = (name) => `https://unpkg.com/lucide-static@latest/icons/${name}.svg`;

/* =========================================================
   VIDEO CARD COMPONENT
========================================================= */
const VideoCard = ({ video, onPlay, isPlaying }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -6, transition: { duration: 0.2 } }}
    onClick={() => onPlay(video)}
    style={{
      ...styles.card,
      borderColor: isPlaying ? "rgba(250, 204, 21, 0.5)" : "rgba(255, 255, 255, 0.08)",
      boxShadow: isPlaying ? "0 0 30px rgba(250, 204, 21, 0.15)" : "none",
    }}
  >
    {/* Thumbnail */}
    <div style={styles.thumbnailWrap}>
      <img src={video.thumbnail} alt={video.title} style={styles.thumbnail} draggable={false} />
      
      {/* Play Overlay */}
      <motion.div 
        style={styles.playOverlay}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        animate={{ opacity: isPlaying ? 1 : 0 }}
      >
        <div style={{
          ...styles.playBtn,
          background: isPlaying ? "#facc15" : "rgba(255,255,255,0.15)",
          borderColor: isPlaying ? "#facc15" : "rgba(255,255,255,0.4)",
        }}>
          <img 
            src={lucide(isPlaying ? "pause" : "play")} 
            alt="Play" 
            style={{ width: 18, height: 18, filter: isPlaying ? "none" : "invert(1)", marginLeft: isPlaying ? 0 : 2 }} 
          />
        </div>
      </motion.div>

      {/* Playing Badge */}
      {isPlaying && (
        <div style={styles.liveBadge}>
          <span style={styles.liveDot} />
          Playing
        </div>
      )}
    </div>

    {/* Info */}
    <div style={styles.cardInfo}>
      <h4 style={styles.cardTitle}>{video.title}</h4>
      <p style={styles.cardChannel}>{video.channelTitle}</p>
    </div>
  </motion.div>
);

/* =========================================================
   MAIN YOUTUBE COMPONENT
========================================================= */
export default function Step12_YouTube({ autoplay = false }) {
  const [query, setQuery] = useState("");
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);
  const [nextPage, setNextPage] = useState(null);
  const [totalResults, setTotalResults] = useState(0);
  
  const playerRef = useRef(null);
  const searchRef = useRef(null);

  const suggestions = [
    "Birthday songs 2026", "Motivational speeches", "Relaxing birthday music",
    "Golden hits classics", "Cinematic orchestral", "Life changing quotes",
  ];

  const handleSearch = useCallback(async (q = query, page = null) => {
    const trimmed = (q || query).trim();
    if (!trimmed) return;

    setLoading(true);
    if (!page) setVideos([]);

    try {
      const res = await api.searchYouTube(trimmed, 12, page);
      setVideos((prev) => (page ? [...prev, ...res.videos] : res.videos));
      setNextPage(res.nextPageToken || null);
      setTotalResults(res.totalResults || 0);
    } catch (err) {
      toast.error(err.message || "YouTube search failed");
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handlePlay = useCallback((video) => {
    setPlayingVideo((prev) => (prev?.id === video.id ? null : video));
    setTimeout(() => {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  }, []);

  useEffect(() => {
    handleSearch("Happy birthday music golden", null);
  }, []);

  useEffect(() => {
    if (autoplay && videos.length > 0 && !playingVideo) {
      setPlayingVideo(videos[0]);
    }
  }, [autoplay, videos, playingVideo]);

  // Inject Keyframes for Pulse & Skeleton
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes pulseGold { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
      .skeleton-box {
        background: linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%);
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* ── HEADER ── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={styles.header}>
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }} 
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            style={styles.iconWrap}
          >
            <img src={lucide("clapperboard")} alt="Cinema" style={styles.iconImg} />
          </motion.div>
          <span style={styles.kicker}>The Golden Cinema</span>
          <h2 style={styles.title}>YouTube Discovery</h2>
          <p style={styles.subtitle}>Search, watch, and enjoy — your personal birthday entertainment hub.</p>
        </motion.div>

        {/* ── SEARCH BAR ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={styles.searchSection}>
          <div style={styles.searchBar}>
            <img src={lucide("search")} alt="Search" style={{ width: 18, height: 18, opacity: 0.5, marginLeft: 16 }} />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search YouTube..."
              style={styles.input}
            />
            <button onClick={() => handleSearch()} disabled={!query.trim() || loading} style={styles.searchBtn}>
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          {/* Suggestions */}
          <div style={styles.chipsWrap}>
            {suggestions.map((s) => (
              <button key={s} onClick={() => { setQuery(s); handleSearch(s); }} style={styles.chip}>
                {s}
              </button>
            ))}
          </div>
        </motion.div>

        {/* ── ACTIVE PLAYER ── */}
        <AnimatePresence>
          {playingVideo && (
            <motion.div
              ref={playerRef}
              key="player"
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 40 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
              style={styles.playerWrapper}
            >
              <div style={styles.playerGlass}>
                <div style={styles.iframeWrap}>
                  <iframe
                    src={`${playingVideo.embedUrl}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&fs=1&playsinline=1`}
                    title={playingVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    style={styles.iframe}
                  />
                </div>
                <div style={styles.playerInfo}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={styles.playerTitle}>{playingVideo.title}</h3>
                    <p style={styles.playerChannel}>{playingVideo.channelTitle}</p>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <a href={playingVideo.url} target="_blank" rel="noopener noreferrer" style={styles.ghostBtn}>
                      <img src={lucide("external-link")} alt="Open" style={{ width: 14, height: 14, filter: "invert(1)" }} />
                      <span>Open</span>
                    </a>
                    <button onClick={() => setPlayingVideo(null)} style={styles.closeBtn}>
                      <img src={lucide("x")} alt="Close" style={{ width: 16, height: 16, filter: "invert(1)" }} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RESULTS INFO ── */}
        {totalResults > 0 && !loading && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.resultsInfo}>
            {totalResults.toLocaleString()} results for "{query}"
          </motion.p>
        )}

        {/* ── VIDEO GRID ── */}
        {loading && videos.length === 0 ? (
          <div style={styles.grid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={styles.card}>
                <div className="skeleton-box" style={{ aspectRatio: "16/9", borderRadius: "16px 16px 0 0" }} />
                <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="skeleton-box" style={{ height: 14, borderRadius: 4, width: "100%" }} />
                  <div className="skeleton-box" style={{ height: 14, borderRadius: 4, width: "60%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.emptyState}>
            <img src={lucide("tv")} alt="Empty" style={{ width: 48, height: 48, filter: "invert(1)", opacity: 0.3, marginBottom: 16 }} />
            <p>Search for any YouTube video above</p>
          </motion.div>
        ) : (
          <>
            <div style={styles.grid}>
              {videos.map((video, i) => (
                <motion.div key={video.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 8) * 0.05 }}>
                  <VideoCard video={video} onPlay={handlePlay} isPlaying={playingVideo?.id === video.id} />
                </motion.div>
              ))}
            </div>

            {nextPage && (
              <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
                <button onClick={() => handleSearch(query, nextPage)} disabled={loading} style={styles.loadMoreBtn}>
                  {loading ? "Loading..." : "Load More Videos"}
                  {!loading && <img src={lucide("chevron-down")} alt="More" style={{ width: 16, height: 16, filter: "invert(1)" }} />}
                </button>
              </div>
            )}
          </>
        )}

        {/* ── FOOTER ── */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} style={styles.footer}>
          <div style={styles.footerLine} />
          <p style={styles.footerTitle}>Thank you for this golden journey ✨</p>
          <p style={styles.footerSub}>© 2026 The Golden Sovereignty — Crafted With Love</p>
        </motion.div>

      </div>
    </div>
  );
}

/* =========================================================
   PROFESSIONAL STYLES
========================================================= */
const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #064e3b 0%, #022c22 100%)",
    color: "#ffffff",
    padding: "80px 24px",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
  },
  
  // Header
  header: { textAlign: "center", marginBottom: 48 },
  iconWrap: {
    width: 72, height: 72, borderRadius: "50%", margin: "0 auto 24px",
    background: "rgba(250, 204, 21, 0.1)", border: "1px solid rgba(250, 204, 21, 0.2)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  iconImg: { width: 32, height: 32, filter: "invert(1)", opacity: 0.9 },
  kicker: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.2em", color: "rgba(250, 204, 21, 0.7)", fontWeight: 700, display: "block", marginBottom: 12 },
  title: {
    fontSize: "clamp(32px, 6vw, 52px)", fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: 700, marginBottom: 16, background: "linear-gradient(135deg, #facc15, #fbbf24)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
  },
  subtitle: { fontSize: "clamp(14px, 2vw, 16px)", color: "rgba(255,255,255,0.6)", maxWidth: 480, margin: "0 auto", lineHeight: 1.6 },

  // Search
  searchSection: { maxWidth: 700, margin: "0 auto 48px" },
  searchBar: {
    display: "flex", alignItems: "center", background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, overflow: "hidden",
    backdropFilter: "blur(12px)", transition: "border-color 0.3s",
  },
  input: {
    flex: 1, background: "transparent", border: "none", outline: "none",
    color: "white", padding: "16px 12px", fontSize: 15,
  },
  searchBtn: {
    padding: "12px 24px", margin: 6, borderRadius: 12, border: "none",
    background: "linear-gradient(90deg, #facc15, #fbbf24)", color: "#052e16",
    fontWeight: 800, cursor: "pointer", fontSize: 14,
  },
  chipsWrap: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16, justifyContent: "center" },
  chip: {
    padding: "8px 14px", borderRadius: 99, background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)",
    fontSize: 12, cursor: "pointer", transition: "all 0.2s",
  },

  // Player
  playerWrapper: { overflow: "hidden" },
  playerGlass: {
    borderRadius: 24, overflow: "hidden", background: "rgba(0,0,0,0.4)",
    border: "1px solid rgba(250, 204, 21, 0.3)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
  },
  iframeWrap: { position: "relative", width: "100%", aspectRatio: "16/9", background: "#000" },
  iframe: { position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" },
  playerInfo: {
    padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 20, background: "rgba(255,255,255,0.02)", borderTop: "1px solid rgba(255,255,255,0.05)",
  },
  playerTitle: { fontSize: 16, fontWeight: 600, marginBottom: 4, color: "#fde68a", lineHeight: 1.4 },
  playerChannel: { fontSize: 13, color: "rgba(255,255,255,0.5)" },
  ghostBtn: {
    display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "white",
    fontSize: 12, fontWeight: 600, textDecoration: "none", cursor: "pointer",
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  },

  // Grid & Cards
  resultsInfo: { fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 20, fontWeight: 500 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 },
  card: {
    borderRadius: 16, overflow: "hidden", background: "rgba(255,255,255,0.03)",
    border: "1px solid", cursor: "pointer", transition: "all 0.3s ease",
  },
  thumbnailWrap: { position: "relative", aspectRatio: "16/9", overflow: "hidden", background: "#000" },
  thumbnail: { width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" },
  playOverlay: {
    position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)",
  },
  playBtn: {
    width: 48, height: 48, borderRadius: "50%", border: "2px solid",
    display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s",
  },
  liveBadge: {
    position: "absolute", top: 12, left: 12, background: "#facc15", color: "#052e16",
    fontSize: 10, fontWeight: 800, padding: "4px 10px", borderRadius: 99,
    display: "flex", alignItems: "center", gap: 6, textTransform: "uppercase", letterSpacing: "0.05em",
  },
  liveDot: { width: 6, height: 6, borderRadius: "50%", background: "#052e16", animation: "pulseGold 1.5s infinite" },
  cardInfo: { padding: 16 },
  cardTitle: { fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.9)", marginBottom: 6, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" },
  cardChannel: { fontSize: 12, color: "rgba(255,255,255,0.4)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },

  // States
  emptyState: { textAlign: "center", padding: "80px 20px", color: "rgba(255,255,255,0.5)", fontSize: 15 },
  loadMoreBtn: {
    display: "flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 12,
    border: "1px solid rgba(250, 204, 21, 0.3)", background: "transparent", color: "#facc15",
    fontWeight: 700, fontSize: 14, cursor: "pointer",
  },

  // Footer
  footer: { textAlign: "center", marginTop: 100, paddingTop: 40, position: "relative" },
  footerLine: { height: 1, background: "linear-gradient(90deg, transparent, rgba(250,204,21,0.3), transparent)", marginBottom: 40 },
  footerTitle: { fontSize: "clamp(24px, 4vw, 32px)", fontFamily: "Georgia, 'Times New Roman', serif", color: "#fde68a", marginBottom: 16 },
  footerSub: { fontSize: 11, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600 },
};