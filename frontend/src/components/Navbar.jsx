import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaRocket,
  FaHome,
  FaVideo,
  FaBookOpen,
  FaEnvelope,
  FaNewspaper,
  FaCrown,
  FaYoutube,
  FaStar,
  FaUser,
  FaSignInAlt,
  FaUserPlus,
  FaUserCog,
  FaArrowRight,
} from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";

const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHoveringCTA, setIsHoveringCTA] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const toggleRef = useRef(null);
  const userMenuRef = useRef(null);

  // Close mobile menu on route change
  useEffect(() => {
    const closeMenus = () => {
      setMenuOpen(false);
      setShowUserMenu(false);
    };
    closeMenus();
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = originalOverflow || "unset";
    }
    return () => {
      document.body.style.overflow = originalOverflow || "unset";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setShowUserMenu(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Track active section on Home page
  const [activeSection, setActiveSection] = useState("characters");

  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection("");
      return;
    }

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollPosition = window.scrollY + 145;
          const storiesEl = document.getElementById("stories");
          const shortsEl = document.getElementById("shorts");
          const videosEl = document.getElementById("videos");

          if (storiesEl && scrollPosition >= storiesEl.offsetTop) {
            setActiveSection("stories");
          } else if (shortsEl && scrollPosition >= shortsEl.offsetTop) {
            setActiveSection("shorts");
          } else if (videosEl && scrollPosition >= videosEl.offsetTop) {
            setActiveSection("videos");
          } else {
            setActiveSection("characters");
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  // ============ SECTION & PAGE NAVIGATION HANDLERS ============
  
  const scrollToSection = (sectionId) => {
    setMenuOpen(false);
    setShowUserMenu(false);

    if (location.pathname === "/") {
      if (sectionId === "characters") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = Math.round(elementPosition + window.pageYOffset);
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  // Home - Smooth scroll to JungleFriends section
  const handleHome = () => {
    scrollToSection("characters");
  };

  // Videos - Smooth scroll to VideoSection (before all-videos)
  const handleVideos = () => {
    scrollToSection("videos");
  };

  // Shorts - Smooth scroll to ShortsHomeSection (before all-shorts)
  const handleShorts = () => {
    scrollToSection("shorts");
  };

  // Stories - Smooth scroll to StoryCards
  const handleStories = () => {
    scrollToSection("stories");
  };

  // Contact - Opens popup (NO page navigation) - FIXED
  const handleContact = (e) => {
    e.preventDefault(); // Prevent any default behavior
    setMenuOpen(false);
    setShowUserMenu(false);
    // Dispatch custom event for popup
    window.dispatchEvent(new CustomEvent("openContact"));
  };

  // Newsletter - Opens popup (NO page navigation) - FIXED
  const handleNewsletter = (e) => {
    e.preventDefault(); // Prevent any default behavior
    setMenuOpen(false);
    setShowUserMenu(false);
    // Dispatch custom event for popup
    window.dispatchEvent(new CustomEvent("openNewsletter"));
  };

  // Login - Direct page navigation
  const handleLogin = () => {
    navigate("/login");
    setMenuOpen(false);
    setShowUserMenu(false);
  };

  // Register - Direct page navigation
  const handleRegister = () => {
    navigate("/register");
    setMenuOpen(false);
    setShowUserMenu(false);
  };

  // Dashboard - Direct page navigation (Admin only)
  const handleDashboard = () => {
    navigate("/admin");
    setMenuOpen(false);
    setShowUserMenu(false);
  };

  // YouTube - External link (opens in new tab)
  const handleYouTube = () => {
    window.open("https://www.youtube.com/@KahaniLandOfficial", "_blank");
    setMenuOpen(false);
    setShowUserMenu(false);
  };

  // Logout - Logout and redirect to Login
  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
    navigate("/login");
  };

  const isHomeActive = location.pathname === "/" && (activeSection === "characters" || !activeSection);
  const isVideosActive = (location.pathname === "/" && activeSection === "videos") || (location.pathname.startsWith("/video") && location.pathname !== "/");
  const isShortsActive = (location.pathname === "/" && activeSection === "shorts") || location.pathname.startsWith("/shorts") || location.pathname.startsWith("/all-shorts");
  const isStoriesActive = (location.pathname === "/" && activeSection === "stories") || (location.pathname.startsWith("/stor") && location.pathname !== "/");

  const isActiveRoute = (path) => {
    if (path === "/") {
      return isHomeActive;
    }
    if (path === "/videos") {
      return isVideosActive;
    }
    if (path === "/shorts") {
      return isShortsActive;
    }
    if (path === "/stories") {
      return isStoriesActive;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2.2s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes gradient-shift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          animation: gradient-shift 6s ease infinite;
          background-size: 200% 200%;
        }

        @keyframes monkey-swing {
          0%, 100% { transform: rotate(-5deg); transform-origin: top center; }
          50% { transform: rotate(5deg); transform-origin: top center; }
        }
        .animate-monkey-swing {
          animation: monkey-swing 3s ease-in-out infinite;
        }

        .transform-gpu {
          transform: translateZ(0);
          backface-visibility: hidden;
        }

        .mobile-toggle-btn {
          width: 44px;
          height: 44px;
          font-size: 18px;
          flex-shrink: 0;
          position: relative;
          z-index: 60;
          border-bottom: 3px solid #b45309;
        }

        .mobile-dropdown-wrap {
          position: absolute;
          left: 0;
          right: 0;
          top: calc(100% + 10px);
          z-index: 50;
          padding: 0 8px;
          pointer-events: none;
        }
        .mobile-dropdown-wrap.open {
          pointer-events: auto;
        }

        .mobile-dropdown-inner {
          max-height: 0;
          opacity: 0;
          overflow: hidden;
          transition: max-height 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275),
                      opacity 0.3s ease,
                      transform 0.3s ease;
          transform: translateY(-15px) scale(0.95);
          transform-origin: top center;
          border-radius: 2rem;
          background: linear-gradient(to bottom, rgba(76, 29, 149, 0.96), rgba(46, 16, 101, 0.96));
          border: 4px solid #1f1906;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
        }
        .mobile-dropdown-inner.open {
          max-height: 85vh;
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .mobile-dropdown-scroll {
          max-height: 75vh;
          overflow-y: auto;
          padding: 20px 16px;
        }

        .nav-link-desktop {
          transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
          white-space: nowrap;
          font-family: 'Comic Sans MS', 'Chalkboard SE', sans-serif;
          position: relative;
        }
        .nav-link-desktop:hover {
          transform: translateY(-1.5px) scale(1.04);
          background: rgba(255, 255, 255, 0.20);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: rgba(255, 255, 255, 0.40) !important;
        }
        .nav-link-desktop.active {
          background: rgba(255, 255, 255, 0.22) !important;
          border-color: rgba(255, 255, 255, 0.35) !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.40) !important;
        }
        .nav-link-desktop.active::after {
          content: '';
          position: absolute;
          bottom: 2px;
          left: 50%;
          transform: translateX(-50%);
          width: 22px;
          height: 3px;
          background: #facc15;
          border-radius: 9999px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
        }

        .nav-link-auth,
        .nav-link-login {
          background: linear-gradient(135deg, #f97316, #ea580c) !important;
          border: 1.5px solid rgba(255, 255, 255, 0.4) !important;
          color: white !important;
          box-shadow: 0 4px 14px rgba(249, 115, 22, 0.4);
        }
        .nav-link-auth:hover,
        .nav-link-login:hover {
          background: linear-gradient(135deg, #ea580c, #c2410c) !important;
          border-color: #fef08a !important;
          transform: translateY(-1px) scale(1.04);
          box-shadow: 0 6px 18px rgba(249, 115, 22, 0.55);
        }
        .nav-link-auth svg,
        .nav-link-login svg {
          color: white !important;
        }

        .mobile-link {
          animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
          font-family: 'Comic Sans MS', 'Chalkboard SE', sans-serif;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .mobile-link-auth,
        .mobile-link-login {
          background: linear-gradient(135deg, #f97316, #ea580c) !important;
          border: 2px solid #fde047 !important;
          color: white !important;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);
        }
        .mobile-link-auth:hover,
        .mobile-link-login:hover {
          background: linear-gradient(135deg, #ea580c, #c2410c) !important;
          border-color: #fef08a !important;
        }
        .mobile-link-auth svg,
        .mobile-link-login svg {
          color: white !important;
        }

        .logo-img {
          height: 50px;
          width: auto;
          max-width: 100%;
          object-fit: contain;
          transition: transform 0.3s ease;
          cursor: pointer;
        }
        @media (min-width: 640px) { .logo-img { height: 58px; max-width: 100%; } }
        @media (min-width: 1024px) { .logo-img { height: 80px; max-width: 100%; } }
        @media (min-width: 1280px) { .logo-img { height: 88px; max-width: 100%; } }

        .navbar-container {
          background: linear-gradient(
            135deg, 
            rgba(255, 255, 255, 0.28) 0%, 
            rgba(255, 255, 255, 0.14) 50%, 
            rgba(255, 255, 255, 0.22) 100%
          );
          backdrop-filter: blur(18px) saturate(180%);
          -webkit-backdrop-filter: blur(18px) saturate(180%);
          border-radius: 2rem;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), 
                      inset 0 1.2px 2px rgba(255, 255, 255, 0.50);
          padding: 6px 14px;
          border: 1.8px solid rgba(255, 255, 255, 0.45);
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          min-height: 66px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @media (min-width: 768px) {
          .navbar-container {
            border-radius: 3rem;
            padding: 7px 18px;
            border: 2px solid rgba(255, 255, 255, 0.48);
            min-height: 74px;
            box-shadow: 0 10px 32px rgba(0, 0, 0, 0.14), 
                        inset 0 1.2px 2px rgba(255, 255, 255, 0.55);
          }
        }
        @media (min-width: 1024px) {
          .navbar-container {
            min-height: 82px;
            padding: 8px 20px;
          }
        }
        @media (min-width: 1280px) {
          .navbar-container {
            min-height: 88px;
            padding: 9px 24px;
          }
        }

        .navbar-gradient {
          display: none;
        }

        @media (max-width: 1023px) {
          .logo-wrapper { 
            flex: 1; 
            display: flex; 
            align-items: center;
            margin-right: 10px;
          }
        }
        @media (min-width: 1024px) {
          .logo-wrapper { 
            position: absolute; 
            left: 18px; 
            top: 50%; 
            transform: translateY(-50%); 
            z-index: 10; 
          }
          .desktop-spacer { 
            display: block; 
            width: 110px; 
            flex-shrink: 0; 
          }
        }
        @media (min-width: 1280px) {
          .logo-wrapper { left: 22px; }
          .desktop-spacer { width: 122px; }
        }

        .user-menu-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          background: white;
          border-radius: 1.5rem;
          padding: 8px;
          min-width: 200px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
          border: 2px solid #e5e7eb;
          z-index: 100;
          animation: fadeInUp 0.2s ease-out;
        }

        body {
          margin: 0 !important;
          padding: 0 !important;
        }

        header.navbar-main-header {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100% !important;
          z-index: 50 !important;
          padding-top: 12px !important;
          padding-bottom: 6px !important;
          margin: 0 !important;
        }

        .page-content {
          padding-top: 100px !important;
        }

        @media (min-width: 768px) {
          .page-content {
            padding-top: 120px !important;
          }
        }
        @media (min-width: 1024px) {
          .page-content {
            padding-top: 135px !important;
          }
        }
      `}</style>
      
      <header className="navbar-main-header fixed top-0 left-0 w-full z-[9999] m-0 p-0">
        {/* Mobile Overlay */}
        <div 
          className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} 
          onClick={() => setMenuOpen(false)} 
        />

        {/* Main Navbar */}
        <nav className="w-full max-w-[86rem] mx-auto px-2 sm:px-6 relative">
          {/* Hanging Monkey Mascot */}
          <div className="hidden lg:block absolute right-[35px] xl:right-[42px] top-[-10px] z-30 pointer-events-none animate-monkey-swing transform-gpu">
            <svg width="48" height="76" viewBox="0 0 100 160" fill="none">
              <line x1="50" y1="0" x2="50" y2="70" stroke="#facc15" strokeWidth="3" strokeDasharray="3 3" />
              <circle cx="50" cy="95" r="18" fill="#a16207" />
              <circle cx="50" cy="95" r="12" fill="#fef08a" />
              <circle cx="50" cy="65" r="15" fill="#a16207" />
              <circle cx="43" cy="65" r="7" fill="#fef08a" />
              <circle cx="57" cy="65" r="7" fill="#fef08a" />
              <circle cx="46" cy="62" r="2.5" fill="#000" />
              <circle cx="54" cy="62" r="2.5" fill="#000" />
              <path d="M45 71 Q50 75 55 71" stroke="#000" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <div className="navbar-container">
            <div className="navbar-gradient"><div /></div>

            {/* Logo - Direct link to Home */}
            <div className="logo-wrapper">
              <img
                src="/images/Navbar/logo.avif"
                alt="KahaniLand"
                className="logo-img animate-bounce-slow transform-gpu"
                style={{ animationDuration: '3s' }}
                onClick={handleHome}
              />
            </div>

            <div className="desktop-spacer hidden lg:block" />

            {/* ============ DESKTOP NAVIGATION ============ */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2 relative z-10 mx-auto lg:pl-2 xl:pl-4">
              
              {/* 1. HOME - Direct Page */}
              <button
                onClick={handleHome}
                className={`nav-link-desktop group flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer transition-all duration-300 ${
                  isHomeActive 
                    ? "active border-yellow-300 bg-white/40 shadow-sm" 
                    : "border-transparent hover:border-white/70 hover:bg-white/25 text-white"
                }`}
              >
                <FaHome className="text-yellow-300 text-sm xl:text-base transition-transform duration-300 group-hover:scale-125 filter drop-shadow" />
                <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] text-white group-hover:text-yellow-300 font-black">
                  Home
                </span>
              </button>

              {/* 2. VIDEOS - Direct Page (VideoSection) */}
              <button
                onClick={handleVideos}
                className={`nav-link-desktop group flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer transition-all duration-300 ${
                  isVideosActive 
                    ? "active border-yellow-300 bg-white/40 shadow-sm" 
                    : "border-transparent hover:border-white/70 hover:bg-white/25 text-white"
                }`}
              >
                <FaVideo className="text-yellow-300 text-sm xl:text-base transition-transform duration-300 group-hover:scale-125 filter drop-shadow" />
                <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] text-white group-hover:text-yellow-300 font-black">
                  Videos
                </span>
              </button>

              {/* 2B. SHORTS - Smooth Scroll to ShortsHomeSection */}
              <button
                onClick={handleShorts}
                className={`nav-link-desktop group flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer transition-all duration-300 ${
                  isShortsActive
                    ? "active border-yellow-300 bg-white/40 shadow-sm"
                    : "border-transparent hover:border-white/70 hover:bg-white/25 text-white"
                }`}
              >
                <span className="text-yellow-300 text-sm xl:text-base transition-transform duration-300 group-hover:scale-125 filter drop-shadow">⚡</span>
                <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] text-white group-hover:text-yellow-300 font-black">
                  Shorts
                </span>
              </button>

              {/* 3. STORIES - Direct Page */}
              <button
                onClick={handleStories}
                className={`nav-link-desktop group flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer transition-all duration-300 ${
                  isStoriesActive 
                    ? "active border-yellow-300 bg-white/40 shadow-sm" 
                    : "border-transparent hover:border-white/70 hover:bg-white/25 text-white"
                }`}
              >
                <FaBookOpen className="text-yellow-300 text-sm xl:text-base transition-transform duration-300 group-hover:scale-125 filter drop-shadow" />
                <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] text-white group-hover:text-yellow-300 font-black">
                  Stories
                </span>
              </button>
              
              {/* 4. NEWSLETTER - Popup (NO Page Navigation) */}
              <button
                onClick={handleNewsletter}
                type="button"
                className={`nav-link-desktop group flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer transition-all duration-300 ${
                  isActiveRoute("/newsletter") 
                    ? "active border-yellow-300 bg-white/40 shadow-sm" 
                    : "border-transparent hover:border-white/70 hover:bg-white/25 text-white"
                }`}
              >
                <FaNewspaper className="text-yellow-300 text-sm xl:text-base transition-transform duration-300 group-hover:scale-125 filter drop-shadow" />
                <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] text-white group-hover:text-yellow-300 font-black">
                  Newsletter
                </span>
              </button>

              {/* 5. CONTACT - Popup (NO Page Navigation) */}
              <button
                onClick={handleContact}
                type="button"
                className="nav-link-desktop group flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full text-white font-black text-xs xl:text-sm tracking-wide border-2 border-transparent hover:border-white/70 hover:bg-white/25 transform-gpu cursor-pointer transition-all duration-300"
              >
                <FaEnvelope className="text-yellow-300 text-sm xl:text-base transition-transform duration-300 group-hover:scale-125 filter drop-shadow" />
                <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] text-white group-hover:text-yellow-300 font-black">
                  Contact
                </span>
              </button>
            </div>

            {/* ============ DESKTOP RIGHT SECTION ============ */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3 z-10 flex-shrink-0">
              
              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-1.5 xl:px-3.5 xl:py-2 rounded-full bg-white/20 hover:bg-white/30 transition border-2 border-white/30 text-white font-bold"
                  >
                    <FaUser />
                    <span className="text-sm">{user?.name?.split(' ')[0] || 'User'}</span>
                  </button>
                  
                  {showUserMenu && (
                    <div className="user-menu-dropdown">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-bold text-gray-800">{user?.name}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-bold">
                          {user?.role || 'user'}
                        </span>
                      </div>
                      <div className="py-1">
                        {(isAdmin || isSuperAdmin) && (
                          <button
                            onClick={handleDashboard}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition flex items-center gap-2 font-bold"
                          >
                            <FaUserCog /> Dashboard
                          </button>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition flex items-center gap-2 font-bold"
                        >
                          <FaSignInAlt className="rotate-180" /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* LOGIN - Direct Page */}
                  <button
                    onClick={handleLogin}
                    className="nav-link-desktop nav-link-login group flex items-center gap-2 px-4 py-2 xl:px-5 xl:py-2.5 rounded-full text-white font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer shadow-lg"
                  >
                    <FaSignInAlt className="text-white text-sm xl:text-base transition-transform duration-300 group-hover:scale-125" />
                    <span className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)]">Login</span>
                  </button>
                  
                  {/* SIGN UP - Direct Page */}
                  <button
                    onClick={handleRegister}
                    className="nav-link-desktop nav-link-auth group flex items-center gap-2 px-4 py-2 xl:px-5 xl:py-2.5 rounded-full text-white font-black text-xs xl:text-sm tracking-wide border-2 transform-gpu cursor-pointer shadow-lg"
                  >
                    <FaUserPlus className="text-white text-sm xl:text-base transition-transform duration-300 group-hover:scale-125" />
                    <span className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)]">Sign Up</span>
                  </button>
                </>
              )}

              {/* YOUTUBE - External Link (New Tab) */}
              <button
                className="group relative bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 px-4 py-2 xl:px-5 xl:py-2.5 rounded-full font-black text-white shadow-[0_4px_12px_rgba(220,38,38,0.4)] active:translate-y-1 active:shadow-none transition-all text-xs xl:text-sm flex items-center gap-2 tracking-wider border border-white/30 transform-gpu cursor-pointer"
                onMouseEnter={() => setIsHoveringCTA(true)}
                onMouseLeave={() => setIsHoveringCTA(false)}
                onClick={handleYouTube}
              >
                <FaYoutube className="text-lg xl:text-xl animate-pulse text-white" />
                <span>YOUTUBE</span>
                <FaRocket
                  className={`transition-all duration-500 ease-out ${isHoveringCTA
                    ? "translate-x-2 -translate-y-2 rotate-45 scale-120 text-yellow-300"
                    : "text-white/80"
                  }`}
                />
              </button>
            </div>

            {/* ============ MOBILE TOGGLE ============ */}
            <button
              ref={toggleRef}
              className="lg:hidden mobile-toggle-btn flex items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-md border-2 border-white hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer transform-gpu"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle Navigation"
              aria-expanded={menuOpen}
            >
              <div className={`transition-transform duration-300 transform-gpu ${menuOpen ? "rotate-180" : "rotate-0"}`}>
                {menuOpen ? <FaTimes className="text-sm" /> : <FaBars className="text-sm" />}
              </div>
            </button>
          </div>

          {/* ============ MOBILE DROPDOWN ============ */}
          <div className={`mobile-dropdown-wrap ${menuOpen ? "open" : ""}`}>
            <div className={`mobile-dropdown-inner ${menuOpen ? "open" : ""}`}>
              <div className="mobile-dropdown-scroll">
                
                {/* 1. HOME - Direct Page */}
                <button
                  onClick={handleHome}
                  className={`mobile-link group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 transform-gpu cursor-pointer border ${
                    isActiveRoute("/") ? 'border-yellow-300 bg-white/20' : 'border-transparent hover:border-white/20'
                  } shadow-sm w-full`}
                  style={{ animationDelay: '0s' }}
                >
                  <FaHome className={`text-yellow-300 text-xl group-hover:scale-125 transition-transform duration-200 ${
                    isActiveRoute("/") ? 'scale-110' : ''
                  }`} />
                  <span className="tracking-wide group-hover:text-yellow-300 drop-shadow-md">
                    Home
                  </span>
                  {isActiveRoute("/") && (
                    <FaArrowRight className="ml-auto text-yellow-300 text-sm" />
                  )}
                </button>

                {/* 2. VIDEOS - Direct Page (VideoSection) */}
                <button
                  onClick={handleVideos}
                  className={`mobile-link group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 transform-gpu cursor-pointer border ${
                    isActiveRoute("/videos") ? 'border-yellow-300 bg-white/20' : 'border-transparent hover:border-white/20'
                  } shadow-sm w-full`}
                  style={{ animationDelay: '0.05s' }}
                >
                  <FaVideo className={`text-yellow-300 text-xl group-hover:scale-125 transition-transform duration-200 ${
                    isActiveRoute("/videos") ? 'scale-110' : ''
                  }`} />
                  <span className="tracking-wide group-hover:text-yellow-300 drop-shadow-md">
                    Videos
                  </span>
                  {isActiveRoute("/videos") && (
                    <FaArrowRight className="ml-auto text-yellow-300 text-sm" />
                  )}
                </button>

                {/* 2B. SHORTS - Smooth Scroll to ShortsHomeSection */}
                <button
                  onClick={handleShorts}
                  className={`mobile-link group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 transform-gpu cursor-pointer border ${
                    isActiveRoute("/shorts") ? 'border-yellow-300 bg-white/20' : 'border-transparent hover:border-white/20'
                  } shadow-sm w-full`}
                  style={{ animationDelay: '0.07s' }}
                >
                  <span className="text-yellow-300 text-xl group-hover:scale-125 transition-transform duration-200">⚡</span>
                  <span className="tracking-wide group-hover:text-yellow-300 drop-shadow-md">
                    Shorts
                  </span>
                  {isActiveRoute("/shorts") && (
                    <FaArrowRight className="ml-auto text-yellow-300 text-sm" />
                  )}
                </button>

                {/* 3. STORIES - Direct Page */}
                <button
                  onClick={handleStories}
                  className={`mobile-link group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 transform-gpu cursor-pointer border ${
                    isActiveRoute("/stories") ? 'border-yellow-300 bg-white/20' : 'border-transparent hover:border-white/20'
                  } shadow-sm w-full`}
                  style={{ animationDelay: '0.1s' }}
                >
                  <FaBookOpen className={`text-yellow-300 text-xl group-hover:scale-125 transition-transform duration-200 ${
                    isActiveRoute("/stories") ? 'scale-110' : ''
                  }`} />
                  <span className="tracking-wide group-hover:text-yellow-300 drop-shadow-md">
                    Stories
                  </span>
                  {isActiveRoute("/stories") && (
                    <FaArrowRight className="ml-auto text-yellow-300 text-sm" />
                  )}
                </button>

                {/* 4. NEWSLETTER - Popup (NO Page Navigation) */}
                <button
                  onClick={handleNewsletter}
                  type="button"
                  className="mobile-link w-full group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 border border-transparent hover:border-white/20"
                  style={{ animationDelay: '0.15s' }}
                >
                  <FaNewspaper className="text-yellow-300 text-xl" />
                  <span>Newsletter</span>
                </button>

                {/* 5. CONTACT - Popup (NO Page Navigation) */}
                <button
                  onClick={handleContact}
                  type="button"
                  className="mobile-link w-full group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 border border-transparent hover:border-white/20"
                  style={{ animationDelay: '0.2s' }}
                >
                  <FaEnvelope className="text-yellow-300 text-xl" />
                  <span>Contact</span>
                </button>

                {/* ============ MOBILE AUTH LINKS ============ */}
                {isAuthenticated ? (
                  <>
                    <div className="mobile-link flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl bg-white/10 border border-white/20">
                      <FaUser className="text-yellow-300 text-xl" />
                      <div>
                        <p className="text-white font-bold">{user?.name}</p>
                        <p className="text-white/60 text-sm">{user?.email}</p>
                      </div>
                    </div>
                    {(isAdmin || isSuperAdmin) && (
                      <button
                        onClick={handleDashboard}
                        className="mobile-link w-full group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base hover:bg-white/10 transition-all duration-200 border border-transparent hover:border-white/20"
                      >
                        <FaUserCog className="text-yellow-300 text-xl" />
                        <span>Dashboard</span>
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="mobile-link w-full group flex items-center gap-4 py-3 px-5 mb-2 rounded-2xl text-red-300 font-black text-base hover:bg-red-500/20 transition-all duration-200 border border-transparent hover:border-red-400/30"
                    >
                      <FaSignInAlt className="text-red-300 text-xl rotate-180" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    {/* LOGIN - Direct Page ("signup button type") */}
                    <button
                      onClick={handleLogin}
                      className="mobile-link mobile-link-login w-full group flex items-center justify-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base transition-all duration-200 border-2 shadow-lg"
                      style={{ animationDelay: '0.25s' }}
                    >
                      <FaSignInAlt className="text-white text-xl" />
                      <span>Login</span>
                    </button>
                    
                    {/* SIGN UP - Direct Page */}
                    <button
                      onClick={handleRegister}
                      className="mobile-link mobile-link-auth w-full group flex items-center justify-center gap-4 py-3 px-5 mb-2 rounded-2xl text-white font-black text-base transition-all duration-200 border-2 shadow-lg"
                      style={{ animationDelay: '0.3s' }}
                    >
                      <FaUserPlus className="text-white text-xl" />
                      <span>Sign Up</span>
                    </button>
                  </>
                )}

                {/* YOUTUBE - External Link (New Tab) */}
                <button
                  className="group mt-4 w-full bg-gradient-to-b from-red-400 to-red-600 py-3.5 rounded-2xl font-black text-white text-sm shadow-[0_4px_0_#991b1b] flex items-center justify-center gap-2 transform-gpu active:translate-y-1 active:shadow-none border border-red-400 transition-all duration-150"
                  onClick={handleYouTube}
                >
                  <FaYoutube className="text-2xl animate-bounce" style={{ animationDuration: '2.5s' }} />
                  <span>SUBSCRIBE ON YOUTUBE ✨</span>
                </button>

                {/* Trust Badges */}
                <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-center gap-2 text-xs text-yellow-300/90 font-black tracking-wide">
                  <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg"><FaCrown className="text-yellow-400 text-sm animate-pulse" /> 100% Kids Safe</span>
                  <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg">🚫 Ad-Free</span>
                  <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg"><FaStar className="text-yellow-400" /> Fun Learning</span>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};

export default Navbar;