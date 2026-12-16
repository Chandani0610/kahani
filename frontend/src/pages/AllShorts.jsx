// src/pages/AllShorts.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaPlay, FaStar, FaBolt } from "react-icons/fa";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import VideoModal from "../components/VideoModal";
import { VideoGridSkeleton } from "../components/common/LoadingComponents";
import { videoService, extractVideoId, getYouTubeThumbnail } from "../services/web/videoService";

const AllShorts = () => {
  const navigate = useNavigate();
  const [shorts, setShorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const [activeShortId, setActiveShortId] = useState(null);

  const fetchShorts = useCallback(async (forceRefresh = false) => {
    try {
      if (!forceRefresh) setLoading(true);
      setError(null);
      const data = await videoService.getAll({ video_type: "SHORT" }, forceRefresh);
      const list = Array.isArray(data) ? data : [];
      const onlyShorts = list.filter(
        (v) =>
          (v.video_type === "SHORT" || String(v.youtube_url || "").includes("/shorts/")) &&
          (v.youtube_video_id || extractVideoId(v.youtube_url))
      );
      setShorts(onlyShorts);
    } catch (err) {
      console.error("Error fetching shorts:", err);
      setError("Failed to load Shorts. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShorts(false);
    const poll = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchShorts(true);
      }
    }, 60000);
    const onVis = () => {
      if (document.visibilityState === "visible") {
        fetchShorts(true);
      }
    };
    const onContentUpdated = (e) => {
      const type = e?.detail?.type || "all";
      if (type === "videos" || type === "all") {
        fetchShorts(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("kahaniland:content-updated", onContentUpdated);
    return () => {
      clearInterval(poll);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("kahaniland:content-updated", onContentUpdated);
    };
  }, [fetchShorts]);

  const categories = useMemo(() => {
    const set = new Set(shorts.map((s) => s.category).filter(Boolean));
    return [...set];
  }, [shorts]);

  const filteredShorts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shorts.filter((item) => {
      const matchesCat = !selectedCategory || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        String(item.title || "").toLowerCase().includes(q) ||
        String(item.description || "").toLowerCase().includes(q) ||
        String(item.category || "").toLowerCase().includes(q)
      );
    });
  }, [shorts, selectedCategory, searchQuery]);

  const getEmbedUrl = useCallback((videoId) => {
    if (!videoId) return "";
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
  }, []);

  return (
    <div className="relative min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-emerald-950">
      {/* Full Screen Background Image */}
      <img
        src="/images/video/v1.png"
        alt="KahaniLand Shorts Background"
        className="fixed inset-0 w-full h-full object-cover object-center z-0 pointer-events-none select-none brightness-110"
        decoding="async"
      />
      <div className="fixed inset-0 bg-white/10 z-0 pointer-events-none" />
      <div className="relative z-10">
        <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-purple-900 flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
              aria-label="Go back"
            >
              <FaArrowLeft />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rose-500 text-white text-sm shadow">
                  <FaBolt />
                </span>
                <span>KahaniLand Shorts</span>
              </h1>
              <p className="text-purple-200 text-xs sm:text-sm font-semibold mt-0.5">
                Quick vertical stories, rhymes & fun learning clips ({filteredShorts.length})
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/videos")}
            className="self-start sm:self-auto px-4 py-2 rounded-full bg-yellow-400 hover:bg-yellow-300 text-purple-950 font-black text-xs sm:text-sm shadow-md transition-transform hover:scale-105 cursor-pointer"
          >
            🎬 Watch Long Videos
          </button>
        </div>

        {/* Search & Category Filters */}
        <div className="mb-8 space-y-4">
          <div className="max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Shorts by title or category..."
              className="w-full px-4 py-2.5 rounded-full bg-white/95 text-purple-950 placeholder:text-purple-400 font-semibold text-sm border-2 border-purple-200 focus:outline-none focus:border-yellow-400 shadow-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 border-2 transition-all cursor-pointer ${
                !selectedCategory
                  ? "bg-yellow-400 text-yellow-950 border-yellow-500 shadow-md scale-105"
                  : "bg-white/85 text-purple-900 border-white/30 hover:bg-white"
              }`}
            >
              <FaStar className={!selectedCategory ? "text-yellow-700" : "text-purple-400"} />
              <span>All Shorts</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm border-2 transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-yellow-400 text-yellow-950 border-yellow-500 shadow-md scale-105"
                    : "bg-white/85 text-purple-900 border-white/30 hover:bg-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <VideoGridSkeleton count={10} />
        ) : error ? (
          <div className="text-center py-16 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
            <p className="text-white font-bold text-lg">{error}</p>
            <button
              onClick={fetchShorts}
              className="mt-4 px-6 py-2.5 rounded-full bg-yellow-400 text-purple-950 font-black text-sm cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredShorts.length === 0 ? (
          <div className="text-center py-16 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
            <p className="text-5xl mb-3">⚡</p>
            <h3 className="text-2xl font-black text-white">No Shorts Available Yet</h3>
            <p className="text-purple-200 text-sm mt-2">
              Sync your YouTube Shorts from Admin Panel or try another filter.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
              {filteredShorts.slice(0, visibleCount).map((video, index) => {
                const videoId = video.youtube_video_id || extractVideoId(video.youtube_url);
                if (!videoId) return null;
                const thumb = video.thumbnail_url || video.thumbnail || getYouTubeThumbnail(videoId, "hqdefault");

                return (
                  <motion.div
                    key={video.id || videoId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: Math.min(index, 10) * 0.02 }}
                    onClick={() => setActiveShortId(videoId)}
                    className="group relative aspect-[9/16] bg-slate-950 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5 cursor-pointer border-2 border-yellow-300/70 hover:border-yellow-400"
                  >
                    <img
                      src={thumb}
                      alt={video.title || "Short Video"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading={index < 5 ? "eager" : "lazy"}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-rose-600/90 group-hover:bg-rose-600 text-white flex items-center justify-center shadow-xl border-2 border-white">
                        <FaPlay className="text-sm ml-0.5" />
                      </div>
                    </div>
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black uppercase tracking-wide shadow">
                        Short
                      </span>
                    </div>
                    {video.duration ? (
                      <div className="absolute top-2.5 right-2.5">
                        <span className="px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold">
                          {video.duration}
                        </span>
                      </div>
                    ) : null}
                    <div className="absolute bottom-0 inset-x-0 p-3 flex flex-col justify-end">
                      <h3 className="text-white font-black text-xs sm:text-sm line-clamp-2 leading-snug drop-shadow">
                        {video.title || "Untitled Short"}
                      </h3>
                      <span className="text-[11px] font-bold text-yellow-300 mt-1">
                        {video.category || "Shorts"}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {visibleCount < filteredShorts.length && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 20)}
                  className="px-8 py-3 rounded-full bg-yellow-400 hover:bg-yellow-300 text-purple-950 font-black text-sm shadow-lg transition-transform hover:scale-105 cursor-pointer"
                >
                  Load More Shorts ({filteredShorts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <VideoModal
        videoId={activeShortId}
        isShort={true}
        onClose={() => setActiveShortId(null)}
        getEmbedUrl={getEmbedUrl}
      />
      </div>
    </div>
  );
};

export default AllShorts;
