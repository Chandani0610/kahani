
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

import { videoService } from "../services/web/videoService";

import Navbar from "../components/Navbar";
import JungleFriends from "../components/JungleFriends";
import VideoSection from "../components/VideoSection";
import ShortsHomeSection from "../components/ShortsHomeSection";
import StoryCards from "../components/StoryCards";
import Footer from "../components/Footer";

function Home() {
  const location = useLocation();
  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(true);

  // ==========================================
  // HASH SMOOTH SCROLL HANDLER
  // ==========================================
  useEffect(() => {
    const handleHashScroll = () => {
      const hash = window.location.hash || location.hash;
      if (hash) {
        const id = hash.replace("#", "");
        if (id === "characters") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const timer = setTimeout(() => {
          const el = document.getElementById(id);
          if (el) {
            const elementPosition = el.getBoundingClientRect().top;
            const offsetPosition = Math.round(elementPosition + window.pageYOffset);
            window.scrollTo({ top: offsetPosition, behavior: "smooth" });
          }
        }, 150);
        return () => clearTimeout(timer);
      }
    };

    handleHashScroll();
    window.addEventListener("hashchange", handleHashScroll);
    return () => window.removeEventListener("hashchange", handleHashScroll);
  }, [location.hash, location.pathname]);

  // ==========================================
  // FETCH VIDEOS
  // ==========================================
  useEffect(() => {
    let mounted = true;

    const loadVideos = async (forceRefresh = false) => {
      try {
        if (!forceRefresh) setVideosLoading(true);
        const data = await videoService.getAll({}, forceRefresh);

        if (!mounted) return;

        setVideos(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load videos:", error);

        if (mounted && !forceRefresh) {
          setVideos([]);
        }
      } finally {
        if (mounted) {
          setVideosLoading(false);
        }
      }
    };

    loadVideos(false);

    const handleContentUpdate = (event) => {
      const type = event?.detail?.type || "all";
      if (type === "videos" || type === "all") {
        loadVideos(true);
      }
    };
    window.addEventListener("kahaniland:content-updated", handleContentUpdate);

    const poll = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadVideos(true);
      }
    }, 60000);

    const onVis = () => {
      if (document.visibilityState === "visible") {
        loadVideos(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mounted = false;
      clearInterval(poll);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("kahaniland:content-updated", handleContentUpdate);
    };
  }, []);

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-clip bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 relative flex flex-col justify-between">

      {/* ==========================================
          LIGHTWEIGHT BACKGROUND
      ========================================== */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Top-left light */}
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-yellow-200/20 blur-3xl" />

        {/* Bottom-right light */}
        <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-orange-200/20 blur-3xl" />
      </div>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}
      <div className="relative z-10 flex-1 flex flex-col justify-between">

        {/* NAVBAR */}
        <Navbar />

        {/* ========================================
            PAGE 1: HOME (Jungle Friends / Characters)
        ======================================== */}
        <section id="characters" className="w-full relative">
          <JungleFriends />
        </section>

        {/* ========================================
            PAGE 2: VIDEOS
        ======================================== */}
        <section id="videos" className="w-full relative">
          <VideoSection videos={videos} loading={videosLoading} />
        </section>

        {/* ========================================
            PAGE 2B: SHORTS (Directly below Videos)
        ======================================== */}
        <section id="shorts" className="w-full relative">
          <ShortsHomeSection videos={videos} loading={videosLoading} />
        </section>

        {/* ========================================
            PAGE 3: STORIES
            StoryCards handles story fetching
        ======================================== */}
        <section id="stories" className="w-full relative">
          <StoryCards />
        </section>

        {/* ========================================
            PAGE 4: FOOTER
        ======================================== */}
        <Footer />

      </div>
    </div>
  );
}

export default Home;

