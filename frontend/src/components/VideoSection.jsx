
// src/components/VideoSection.jsx

import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  FaStar,
  FaArrowLeft,
  FaPlay,
  FaClock,
} from "react-icons/fa";

import { motion } from "framer-motion";

import { videoService } from "../services/web/videoService";

import VideoCard from "./VideoCard";
import VideoModal from "./VideoModal";
import Navbar from "./Navbar";
import { VideoGridSkeleton } from "./common/LoadingComponents";

const VideoSection = ({
  videos: propVideos,
  loading: propLoading,
  showOnlyGrid = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  // ==========================================
  // STATE
  // ==========================================

  const [fetchedVideos, setFetchedVideos] = useState([]);

  const [hasLoaded, setHasLoaded] = useState(
    propVideos !== undefined
  );

  const [error, setError] = useState(null);

  const [modal, setModal] = useState(null);
  const [visibleLongCount, setVisibleLongCount] = useState(12);
  const [searchQuery, setSearchQuery] = useState("");

  // ==========================================
  // URL CATEGORY
  // ==========================================

  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const initialCategory =
    params.get("category") || null;

  const [selectedCategory, setSelectedCategory] =
    useState(initialCategory);

  // ==========================================
  // VIDEO SOURCE
  // ==========================================

  /*
    Home.jsx already sends videos.

    Therefore:
    Home page  -> use propVideos
    All Videos -> fetch from API
  */

  const rawVideos =
    propVideos !== undefined
      ? propVideos
      : fetchedVideos;

  const isLoading =
    propLoading !== undefined
      ? propLoading
      : propVideos !== undefined
      ? false
      : !hasLoaded;

  // ==========================================
  // FETCH VIDEOS
  // ==========================================

  const fetchVideos = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);

      const data = await videoService.getAll({}, forceRefresh);

      setFetchedVideos(
        Array.isArray(data) ? data : []
      );

      setHasLoaded(true);
    } catch (err) {
      console.error(
        "Error fetching videos:",
        err
      );

      setError(
        "Failed to load videos. Please try again."
      );

      setHasLoaded(true);
    }
  }, []);

  // ==========================================
  // FETCH ONLY FOR STANDALONE PAGE + AUTO-POLLING
  // ==========================================

  useEffect(() => {
    if (propVideos !== undefined) {
      return;
    }

    const timeoutId = setTimeout(() => {
      fetchVideos(false);
    }, 0);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchVideos(true);
      }
    }, 60000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchVideos(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(pollInterval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [propVideos, fetchVideos]);

  // ==========================================
  // EXTRACT YOUTUBE VIDEO ID
  // ==========================================

  const extractVideoId = useCallback((url) => {
    if (!url || typeof url !== "string") {
      return null;
    }

    const cleanUrl = url.trim();

    const patterns = [
      /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = cleanUrl.match(pattern);

      if (match) {
        return match[1];
      }
    }

    return null;
  }, []);

  // ==========================================
  // YOUTUBE THUMBNAIL
  // ==========================================

  const getThumbnail = useCallback(
    (videoId) => {
      if (!videoId) {
        return "https://img.youtube.com/vi/q-uc5JN2fz4/mqdefault.jpg";
      }
      return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
    },
    []
  );

  // ==========================================
  // YOUTUBE EMBED URL
  // ==========================================

  const getEmbedUrl = useCallback(
    (videoId) => {
      if (!videoId) {
        return "";
      }

      return `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
    },
    []
  );

  // ==========================================
  // VALID VIDEOS
  // ==========================================

  const validVideos = useMemo(() => {
    if (!Array.isArray(rawVideos)) {
      return [];
    }

    return rawVideos.filter(
      (video) =>
        extractVideoId(video?.youtube_url) &&
        video?.video_type !== "SHORT" &&
        !String(video?.youtube_url || "").includes("/shorts/")
    );
  }, [rawVideos, extractVideoId]);

  // ==========================================
  // CATEGORIES
  // ==========================================

  const categories = useMemo(() => {
    const unique = new Set(
      validVideos
        .map((video) => video?.category)
        .filter(Boolean)
    );

    return [...unique];
  }, [validVideos]);

  // ==========================================
  // FILTER VIDEOS
  // ==========================================

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return validVideos.filter((video) => {
      const matchesCat = !selectedCategory || video.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        String(video.title || "").toLowerCase().includes(q) ||
        String(video.description || "").toLowerCase().includes(q) ||
        String(video.category || "").toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery, validVideos]);

  // ==========================================
  // SYNC CATEGORY WITH URL
  // ==========================================

  useEffect(() => {
    if (!showOnlyGrid) {
      return;
    }

    const currentParams = new URLSearchParams(
      location.search
    );

    if (selectedCategory) {
      currentParams.set(
        "category",
        selectedCategory
      );
    } else {
      currentParams.delete("category");
    }

    const queryString =
      currentParams.toString();

    const targetPath = queryString
      ? `/all-videos?${queryString}`
      : "/all-videos";

    const currentPath =
      `${location.pathname}${location.search}`;

    if (currentPath !== targetPath) {
      navigate(targetPath, {
        replace: true,
      });
    }
  }, [
    selectedCategory,
    navigate,
    showOnlyGrid,
    location.search,
    location.pathname,
  ]);

  // ==========================================
  // CATEGORY CLICK
  // ==========================================

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
  };

  // ==========================================
  // CLEAR FILTER
  // ==========================================

  const clearFilters = () => {
    setSelectedCategory(null);

    if (showOnlyGrid) {
      navigate("/all-videos", {
        replace: true,
      });
    }
  };

  // ==========================================
  // VIEW ALL VIDEOS
  // ==========================================

  const handleViewAllVideos = () => {
    const queryParams = new URLSearchParams();

    if (selectedCategory) {
      queryParams.set(
        "category",
        selectedCategory
      );
    }

    const queryString =
      queryParams.toString();

    navigate(
      queryString
        ? `/all-videos?${queryString}`
        : "/all-videos"
    );
  };

  // ==========================================
  // LIGHTWEIGHT ANIMATION
  // ==========================================

  const keyframeAnimationCSS = `
    @keyframes floatUpward {

      0% {
        transform:
          translate3d(0, 105vh, 0)
          rotate(0deg);
      }

      25% {
        transform:
          translate3d(
            calc(var(--x-offset) * 0.4),
            72vh,
            0
          )
          rotate(1.5deg);
      }

      50% {
        transform:
          translate3d(
            calc(var(--x-offset) * -0.4),
            40vh,
            0
          )
          rotate(-1.5deg);
      }

      75% {
        transform:
          translate3d(
            calc(var(--x-offset) * 0.2),
            12vh,
            0
          )
          rotate(0.8deg);
      }

      100% {
        transform:
          translate3d(0, -35vh, 0)
          rotate(0deg);
      }
    }
  `;

  // ==========================================
  // PARACHUTE COLORS
  // ==========================================

  const parachutePatterns = [
    [
      "from-red-500 to-orange-500",
      "from-amber-400 to-yellow-300",
      "from-teal-400 to-cyan-500",
      "from-pink-500 to-purple-600",
    ],

    [
      "from-cyan-500 to-blue-600",
      "from-pink-400 to-rose-500",
      "from-yellow-400 to-amber-300",
      "from-orange-500 to-red-500",
    ],
  ];

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error && showOnlyGrid) {
    return (
      <>
        <Navbar />

        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-indigo-900 p-4">

          <div className="bg-red-500/20 border-2 border-red-400 text-red-200 px-6 py-5 rounded-xl max-w-md text-center">

            <p className="text-4xl mb-3">
              😅
            </p>

            <p className="font-bold">
              {error}
            </p>

            <button
              onClick={fetchVideos}
              className="mt-4 px-6 py-2 bg-yellow-400 text-purple-900 rounded-xl font-bold hover:bg-yellow-300 transition"
            >
              Try Again 🔄
            </button>

          </div>
        </div>
      </>
    );
  }

  // ==========================================
  // ALL VIDEOS GRID
  // ==========================================

  if (showOnlyGrid) {
    return (
      <>
        <Navbar />

        <section className="min-h-screen w-full relative py-8 px-4 md:py-12 md:px-8 page-content">

          {/* Full Screen Background Image */}
          <img
            src="/images/video/vide06.png"
            alt=""
            className="fixed inset-0 w-full h-full object-fill full-screen-bg z-0 pointer-events-none"
          />

          <div className="absolute inset-0 bg-white/10 z-0" />

          <div className="relative z-10 max-w-7xl mx-auto">

            {/* =====================================
                FILTERS
            ===================================== */}

            <div className="mb-8 space-y-4">
              {/* Search Bar */}
              <div className="max-w-md">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Videos..."
                  className="w-full px-4 py-2.5 rounded-full bg-white/95 text-purple-950 placeholder:text-purple-400 font-semibold text-sm border-2 border-purple-200 focus:outline-none focus:border-yellow-400 shadow-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">

                {/* ALL */}
                <button
                  onClick={clearFilters}
                  className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-full font-bold flex items-center gap-2 border-2 shadow-sm backdrop-blur-sm ${
                    !selectedCategory
                      ? "bg-yellow-400 text-yellow-900 border-yellow-500 scale-105 shadow-md"
                      : "bg-white/80 text-gray-800 border-white/30 hover:bg-white"
                  }`}
                >
                  <FaStar
                    className={
                      !selectedCategory
                        ? "text-yellow-600"
                        : "text-gray-400"
                    }
                  />

                  All
                </button>

                {/* CATEGORIES */}
                {categories.map(
                  (category) => (
                    <button
                      key={category}
                      onClick={() =>
                        handleCategoryClick(
                          category
                        )
                      }
                      className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-full font-bold border-2 shadow-sm backdrop-blur-sm ${
                        selectedCategory ===
                        category
                          ? "bg-yellow-400 text-yellow-900 border-yellow-500 scale-105 shadow-md"
                          : "bg-white/80 text-gray-800 border-white/30 hover:bg-white"
                      }`}
                    >
                      {category}
                    </button>
                  )
                )}

              </div>
            </div>

            {/* =====================================
                VIDEO GRID
            ===================================== */}

            {isLoading ? (
              <VideoGridSkeleton count={8} />
            ) : filteredVideos.length === 0 ? (
              <div className="text-center py-16 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-lg">
                <p className="text-4xl mb-4">
                  🎬
                </p>

                <h3 className="text-2xl font-bold text-white">
                  No videos found
                </h3>

                <p className="text-gray-300 mt-2">
                  Try selecting a different category
                </p>
              </div>
            ) : (

              <div>
                {/* LONG VIDEOS SECTION */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                    <span>🎬 Long Videos & Stories</span>
                    <span className="text-sm font-bold text-purple-200">({filteredVideos.length})</span>
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredVideos.slice(0, visibleLongCount).map((video, index) => {
                        const videoId = extractVideoId(video.youtube_url);
                        if (!videoId) return null;

                        return (
                          <motion.div
                            key={video.id || index}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: Math.min(index, 12) * 0.02 }}
                            className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-2 border-purple-200/80 hover:border-purple-400 flex flex-col relative"
                            onClick={() => setModal({ videoId, isShort: false })}
                          >
                            {/* Thumbnail */}
                            <div className="relative aspect-video overflow-hidden bg-slate-950">
                              <img
                                src={video.thumbnail || getThumbnail(videoId)}
                                alt={video.title || "Video"}
                                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                                loading={index < 4 ? "eager" : "lazy"}
                                decoding="async"
                                fetchPriority={index < 4 ? "high" : "auto"}
                                onError={(e) => {
                                  if (!e.currentTarget._hasFailed) {
                                    e.currentTarget._hasFailed = true;
                                    e.currentTarget.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                                  }
                                }}
                              />

                              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors duration-200 flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full bg-red-600/90 group-hover:bg-red-600 text-white flex items-center justify-center shadow-xl group-hover:scale-115 transition-all duration-300 border-2 border-white/90">
                                  <FaPlay className="text-white text-sm ml-0.5" />
                                </div>
                              </div>

                              <div className="absolute top-3 left-3 z-10">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[11px] font-black text-purple-900 shadow-sm border border-purple-100">
                                  <span>🎬</span>
                                  <span>{video.category || "Animated Tale"}</span>
                                </span>
                              </div>

                              {video.duration ? (
                                <div className="absolute bottom-2.5 right-2.5 z-10">
                                  <span className="inline-flex items-center gap-1 bg-black/75 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-0.5 rounded-lg border border-white/20 shadow-xs">
                                    <FaClock className="text-yellow-400 text-[10px]" />
                                    <span>{video.duration}</span>
                                  </span>
                                </div>
                              ) : (
                                <div className="absolute bottom-2.5 right-2.5 z-10">
                                  <span className="inline-flex items-center gap-1 bg-red-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                                    <span>HD Video</span>
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Card Content */}
                            <div className="p-5 flex-1 flex flex-col justify-between bg-gradient-to-b from-white to-purple-50/25">
                              <div>
                                <h3 className="text-purple-950 font-black text-base sm:text-lg line-clamp-1 group-hover:text-pink-600 transition-colors leading-snug">
                                  {video.title || "Untitled Video"}
                                </h3>
                                <p className="text-slate-500 text-xs sm:text-sm mt-1.5 line-clamp-2 leading-relaxed font-medium">
                                  {video.description || "Watch this wonderful animated story on KahaniLand!"}
                                </p>
                              </div>

                              <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-purple-800 bg-purple-100/80 px-2.5 py-1 rounded-lg">
                                  🎈 {video.age_group || "Kids & Family"}
                                </span>
                                <div className="px-3.5 py-1.5 bg-gradient-to-r from-red-500 to-pink-500 group-hover:from-red-600 group-hover:to-pink-600 text-white font-black text-xs rounded-xl shadow-xs group-hover:shadow transition-all flex items-center gap-1.5 border-b border-red-700">
                                  <span>Watch</span>
                                  <span className="group-hover:scale-110 transition-transform">🍿▶</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {visibleLongCount < filteredVideos.length && (
                      <div className="flex justify-center mt-8">
                        <button
                          onClick={() => setVisibleLongCount((prev) => prev + 12)}
                          className="px-8 py-3 rounded-full bg-yellow-400 hover:bg-yellow-300 text-purple-950 font-black text-sm shadow-lg transition-transform hover:scale-105 cursor-pointer"
                        >
                          Load More Videos ({filteredVideos.length - visibleLongCount} remaining)
                        </button>
                      </div>
                    )}
              </div>
            )}

            {/* =====================================
                BACK TO TOP (Same as StoryCards)
            ===================================== */}

            {filteredVideos.length > 0 && (
              <button
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  })
                }
                aria-label="Back to top"
                className="
                  fixed
                  bottom-8
                  right-8
                  p-4
                  bg-yellow-400
                  rounded-full
                  shadow-lg
                  hover:scale-110
                  transition-transform
                  z-30
                  border-2
                  border-yellow-500
                "
              >
                <FaArrowLeft
                  className="
                    rotate-90
                    text-yellow-950
                    text-xl
                  "
                />
              </button>
            )}

          </div>

          {/* Modal */}
          <VideoModal
            videoId={typeof modal === "string" ? modal : modal?.videoId}
            isShort={typeof modal === "object" ? Boolean(modal?.isShort) : false}
            onClose={() =>
              setModal(null)
            }
            getEmbedUrl={getEmbedUrl}
          />

        </section>
      </>
    );
  }

  // ==========================================
  // HOME / FLYING VIDEO VIEW
  // ==========================================

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] overflow-hidden flex flex-col justify-between pt-24 sm:pt-28 pb-8 select-none z-20">

      {/* Animation CSS */}
      <style>
        {keyframeAnimationCSS}
      </style>

      {/* Full Screen Background Image */}
      <img
        src="/images/video/vide06.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none brightness-110 saturate-110"
      />

      {/* ========================================
          FLYING VIDEO CARDS
      ======================================== */}

      <div className="absolute inset-0 w-full h-full z-10">

        <div className="relative w-full h-full">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-white/90 backdrop-blur-md px-6 py-3.5 rounded-full shadow-xl border border-white/40 flex items-center gap-3 animate-pulse">
                <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-gray-800 font-bold text-sm">Launching magical videos... 🎈</span>
              </div>
            </div>
          )}

          {validVideos
            .slice(0, 5)
            .map((video, index) => {

              const videoId =
                extractVideoId(
                  video.youtube_url
                );

              if (!videoId) {
                return null;
              }

              return (
                <VideoCard
                  key={`flying-${video.id}-${index}`}
                  video={video}
                  videoId={videoId}
                  idx={index}
                  parachutePatterns={
                    parachutePatterns
                  }
                  getThumbnail={
                    getThumbnail
                  }
                  setModal={setModal}
                  hideTitle={true}
                />
              );
            })}

        </div>
      </div>

      {/* ========================================
          WATCH ALL VIDEOS
      ======================================== */}

      {validVideos.length > 0 && (
        <div className="relative z-30 flex justify-center mt-auto pb-4 px-4">

          <button
            onClick={handleViewAllVideos}
            className="group px-8 sm:px-10 py-3.5 sm:py-4 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 border-b-4 border-yellow-600 text-yellow-950 font-black rounded-full transition-all duration-300 text-base sm:text-lg shadow-2xl hover:scale-105 active:scale-95 flex items-center gap-3 cursor-pointer"
          >

            <FaPlay className="group-hover:animate-bounce" />

            Watch All Videos

            <span className="text-sm font-normal opacity-75">
              ({validVideos.length} videos)
            </span>

          </button>

        </div>
      )}

      {/* ========================================
          VIDEO MODAL
      ======================================== */}

      <VideoModal
        videoId={typeof modal === "string" ? modal : modal?.videoId}
        isShort={typeof modal === "object" ? Boolean(modal?.isShort) : false}
        onClose={() => setModal(null)}
        getEmbedUrl={getEmbedUrl}
      />

    </div>
  );
};

export default VideoSection;
