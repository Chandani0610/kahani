// src/components/ShortsHomeSection.jsx
import { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaPlay, FaBolt } from "react-icons/fa";
import VideoModal from "./VideoModal";
import { extractVideoId, getYouTubeThumbnail } from "../services/web/videoService";

const ShortsHomeSection = ({ videos = [], loading = false }) => {
  const navigate = useNavigate();
  const [activeShortId, setActiveShortId] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const shorts = useMemo(() => {
    if (!Array.isArray(videos)) return [];
    return videos.filter(
      (v) =>
        (v?.video_type === "SHORT" || String(v?.youtube_url || "").includes("/shorts/")) &&
        (v?.youtube_video_id || extractVideoId(v?.youtube_url))
    );
  }, [videos]);

  const marqueeBase = useMemo(() => {
    if (shorts.length === 0) return [];
    const base = [...shorts];
    while (base.length < 8) {
      base.push(...shorts);
    }
    return base;
  }, [shorts]);

  const marqueeItems = useMemo(
    () => [...marqueeBase, ...marqueeBase],
    [marqueeBase]
  );

  const scrollDuration = Math.max(20, marqueeBase.length * 4);

  const getEmbedUrl = useCallback((videoId) => {
    if (!videoId) return "";
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
  }, []);

  if (!loading && shorts.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] flex flex-col justify-center py-20 sm:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden bg-emerald-950">
      {/* Full Section Background Image */}
      <img
        src="/images/video/v1.png"
        alt="KahaniLand Shorts Background"
        className="absolute inset-0 w-full h-full object-cover object-center z-0 pointer-events-none select-none brightness-110"
        decoding="async"
      />
      <div className="absolute inset-0 bg-white/10 z-0 pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col gap-6 sm:gap-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 bg-black/35 backdrop-blur-md px-5 py-2.5 rounded-full shadow-lg border-2 border-yellow-300 self-start">
            <span className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shadow">
              <FaBolt className="text-sm" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
                KahaniLand Shorts
              </h2>
              <p className="text-[11px] font-bold text-yellow-200">
                Quick 1-minute moral stories & fun clips!
              </p>
            </div>
          </div>

          {shorts.length > 0 && (
            <button
              onClick={() => navigate("/shorts")}
              className="self-start sm:self-auto px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 border-b-4 border-yellow-600 text-yellow-950 font-black rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all text-sm flex items-center gap-2 cursor-pointer"
            >
              <FaPlay className="text-xs" />
              <span>Watch All Shorts ({shorts.length})</span>
            </button>
          )}
        </div>

        {/* Shorts Circular Auto-Scroll */}
        {loading ? (
          <div className="flex gap-4 sm:gap-5 overflow-hidden py-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="w-[155px] sm:w-[190px] md:w-[210px] lg:w-[230px] shrink-0 aspect-[9/16] rounded-2xl bg-black/25 animate-pulse border-2 border-yellow-300/30"
              />
            ))}
          </div>
        ) : (
          <>
            <style>{`
              @keyframes shortsCircleScroll {
                0% {
                  transform: translate3d(0, 0, 0);
                }
                100% {
                  transform: translate3d(-50%, 0, 0);
                }
              }
            `}</style>
            <div
              className="relative overflow-hidden py-2"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 3%, black 97%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 3%, black 97%, transparent)",
              }}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onTouchStart={() => setIsPaused(true)}
              onTouchEnd={() => setIsPaused(false)}
            >
              <div
                className="flex w-max will-change-transform"
                style={{
                  animation: `shortsCircleScroll ${scrollDuration}s linear infinite`,
                  animationPlayState:
                    isPaused || activeShortId ? "paused" : "running",
                }}
              >
                {marqueeItems.map((video, index) => {
                  const videoId =
                    video.youtube_video_id || extractVideoId(video.youtube_url);
                  if (!videoId) return null;
                  const thumb =
                    video.thumbnail_url ||
                    video.thumbnail ||
                    getYouTubeThumbnail(videoId, "hqdefault");

                  return (
                    <div
                      key={`${video.id || videoId}-${index}`}
                      className="pr-4 sm:pr-5 shrink-0"
                    >
                      <div
                        onClick={() => setActiveShortId(videoId)}
                        className="group relative w-[155px] sm:w-[190px] md:w-[210px] lg:w-[230px] aspect-[9/16] bg-slate-950 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5 cursor-pointer border-2 border-yellow-300/70 hover:border-yellow-400"
                      >
                        <img
                          src={thumb}
                          alt={video.title || "Short"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-rose-600/90 group-hover:bg-rose-600 text-white flex items-center justify-center shadow-xl border-2 border-white">
                            <FaPlay className="text-sm ml-0.5" />
                          </div>
                        </div>
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black uppercase shadow">
                            Short
                          </span>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 p-3 flex flex-col justify-end">
                          <h3 className="text-white font-black text-xs sm:text-sm line-clamp-2 leading-snug drop-shadow">
                            {video.title || "Untitled Short"}
                          </h3>
                          <span className="text-[11px] font-bold text-yellow-300 mt-1">
                            {video.category || "Shorts"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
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
  );
};

export default ShortsHomeSection;
