'use client';

import { useOceanScroll } from '@/hooks/useOceanScroll';
import { usePortfolioReadiness } from '@/hooks/usePortfolioReadiness';
import { useTheme } from '@/hooks/useTheme';
import { CertificatesSection } from './CertificatesSection';
import { ContactFooterSection } from './ContactFooterSection';
import { DepthCursorOverlay } from './DepthCursorOverlay';
import { GallerySection } from './GallerySection';
import { HeroSection } from './HeroSection';
import { JourneySection } from './JourneySection';
import { MidOceanAmbientFish } from './MidOceanAmbientFish';
import { Navbar } from './Navbar';
import { OceanFishCompanion } from './OceanFishCompanion';
import { OceanPreloader } from './OceanPreload';
import { TechStackSection } from './TechStackSection';

export function PortfolioApp() {
  const { theme, toggleTheme } = useTheme();
  const {
    progress: loadProgress,
    isReady: isAssetsReady,
    markHeroSceneReady,
    markScrollReady,
  } = usePortfolioReadiness();
  const {
    scrollContainerRef,
    depth,
    activeSectionId,
    fishPose,
    isPreloaderDone,
    handleLayoutChange,
    handleModalOpenChange,
    handlePreloaderReveal,
    handlePreloaderComplete,
    handleNavigate,
  } = useOceanScroll(markScrollReady);

  return (
    <div
      data-ocean-zone={depth.zone}
      data-depth-meters={depth.depthMeters}
      data-theme={theme}
      className="relative min-h-screen"
    >
      <Navbar
        isLightSurface={depth.isLightSurface}
        theme={theme}
        depthMeters={depth.depthMeters}
        activeSectionId={activeSectionId}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
        onMobileMenuOpenChange={handleModalOpenChange}
      />

      <OceanFishCompanion pose={fishPose} depthMeters={depth.depthMeters} />

      {!isPreloaderDone && (
        <OceanPreloader
          progress={loadProgress}
          isReady={isAssetsReady}
          onRevealStart={handlePreloaderReveal}
          onComplete={handlePreloaderComplete}
        />
      )}

      <DepthCursorOverlay
        scrollProgress={depth.progress}
        isLightSurface={depth.isLightSurface}
        theme={theme}
      />

      <main
        ref={scrollContainerRef}
        className={`${
          theme === 'dark' ? 'ocean-depth-canvas-dark' : 'ocean-depth-canvas'
        } relative w-full overflow-hidden transition-[background] duration-500`}
      >
        <HeroSection
          theme={theme}
          onNavigate={handleNavigate}
          onSceneReady={markHeroSceneReady}
        />
        <TechStackSection />
        <div className="relative overflow-hidden">
          <MidOceanAmbientFish />
          <div className="relative z-10">
            <CertificatesSection onModalOpenChange={handleModalOpenChange} />
            <JourneySection />
            <GallerySection
              onLayoutChange={handleLayoutChange}
              onModalOpenChange={handleModalOpenChange}
            />
          </div>
        </div>
        <ContactFooterSection onNavigate={handleNavigate} />
      </main>
    </div>
  );
}
