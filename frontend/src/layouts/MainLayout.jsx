// src/layouts/MainLayout.jsx
import { useState, useEffect, lazy, Suspense } from "react";
import { Outlet } from "react-router-dom";

const Contact = lazy(() => import("../components/Contact"));
const Newsletter = lazy(() => import("../components/Newsletter"));

const MainLayout = () => {
  const [isContactOpen, setIsContactOpen] = useState(false);

  useEffect(() => {
    const handleOpenContact = () => {
      setIsContactOpen(true);
    };

    window.addEventListener("openContact", handleOpenContact);
    return () => {
      window.removeEventListener("openContact", handleOpenContact);
    };
  }, []);

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-clip relative bg-[#fdfbf7] flex flex-col">
      <Outlet />
      {/* Global Contact popup modal - works from any page via Navbar */}
      {isContactOpen && (
        <Suspense fallback={null}>
          <Contact
            isOpen={isContactOpen}
            onClose={() => setIsContactOpen(false)}
          />
        </Suspense>
      )}
      {/* Global Newsletter popup modal - works from any page via Navbar */}
      <Suspense fallback={null}>
        <Newsletter />
      </Suspense>
    </div>
  );
};

export default MainLayout;