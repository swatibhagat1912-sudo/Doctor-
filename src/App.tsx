/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AppointmentSection } from './components/AppointmentSection';
import { CareGallerySection } from './components/CareGallerySection';
import { DentalExplorerSection } from './components/DentalExplorerSection';
import { DentalMachinesSection } from './components/DentalMachinesSection';
import { DoctorsSection } from './components/DoctorsSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { LanguageProvider } from './context/LanguageContext';
import type { ExplorerTabId } from './data/clinicData';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '');
  return p === '/admin' || window.location.hash === '#/admin' || window.location.hash === '#admin';
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isAdminLocation);
  const [activeExplorerTab, setActiveExplorerTab] = useState<ExplorerTabId>('implants');
  const [prefilledTreatment, setPrefilledTreatment] = useState<string>('');
  const [prefilledNote, setPrefilledNote] = useState<string>('');

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateToAdmin = useCallback(() => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (isAdminRoute) {
    return <AdminPanel onBackToSite={navigateToHome} />;
  }

  const scrollToElement = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpToExplorer = (tab: ExplorerTabId) => {
    setActiveExplorerTab(tab);
    scrollToElement('#studio');
  };

  const handleConsultProcedure = (treatmentName: string) => {
    setPrefilledTreatment(treatmentName);
    scrollToElement('#contact');
  };

  const handleBookWithDoctor = (doctorName: string) => {
    setPrefilledNote(`Preferred doctor: ${doctorName}`);
    scrollToElement('#contact');
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-white text-[#0A2540]">
        <Navbar onSelectExplorerTab={setActiveExplorerTab} />

        <main>
          <HeroSection
            onBookNow={() => scrollToElement('#contact')}
            onJumpToTab={handleJumpToExplorer}
          />

          <CareGallerySection
            onConsultProcedure={handleConsultProcedure}
            onJumpToExplorer={handleJumpToExplorer}
          />

          <DentalMachinesSection />

          <DentalExplorerSection
            activeTab={activeExplorerTab}
            onChangeTab={setActiveExplorerTab}
            onConsultProcedure={handleConsultProcedure}
          />

          <ServicesSection
            onSelectServiceForBooking={handleConsultProcedure}
            onJumpToExplorer={handleJumpToExplorer}
          />

          <DoctorsSection onBookWithDoctor={handleBookWithDoctor} />

          <FaqSection />

          <AppointmentSection
            prefilledTreatment={prefilledTreatment}
            prefilledNote={prefilledNote}
          />
        </main>

        <Footer onSelectExplorerTab={setActiveExplorerTab} onOpenAdmin={navigateToAdmin} />

        <WhatsAppWidget />
      </div>
    </LanguageProvider>
  );
}
