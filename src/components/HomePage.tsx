'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/layout/Navbar';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
// import Events from '@/components/sections/Events';
import Accommodations from '@/components/sections/Accommodations';
import ParallaxSection from '@/components/sections/ParallaxSection';
import Footer from '@/components/layout/Footer';
import PopButton from '@/components/ui/PopButton';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import BackToTopButton from '@/components/ui/BackToTopButton';
import Highlights from '@/components/sections/Highlights';
import WaveDivider from '@/components/ui/WaveDivider';
import BandSeparator from '@/components/ui/BandSeparator';

// Formulário e pop-up são pesados e só aparecem ao clicar: ficam fora do carregamento inicial
const loadBookingForm = () => import('@/components/ui/custom/BookingForm');
const loadEventsModal = () => import('@/components/modals/EventsModal');
const BookingForm = dynamic(loadBookingForm, { ssr: false });
const EventsModal = dynamic(loadEventsModal, { ssr: false });

function HomePage() {
  const [isEventsModalOpen, setIsEventsModalOpen] = useState(false);
  const [isBookingFormOpen, setIsBookingFormOpen] = useState(false);

  const [bookingFormUsed, setBookingFormUsed] = useState(false);
  const [eventsModalUsed, setEventsModalUsed] = useState(false);

  useEffect(() => {
    if (isBookingFormOpen) setBookingFormUsed(true);
    if (isEventsModalOpen) setEventsModalUsed(true);
  }, [isBookingFormOpen, isEventsModalOpen]);

  // Com a página pronta, busca os dois em segundo plano para o clique abrir na hora
  useEffect(() => {
    let timer: number | undefined;
    const schedule = () => {
      timer = window.setTimeout(() => {
        loadBookingForm().catch(() => {});
        loadEventsModal().catch(() => {});
      }, 3000);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;

    type E2EWindow = Window & {
      __openBookingFormForE2E?: () => void;
      __closeBookingFormForE2E?: () => void;
    };

    const e2eWindow = window as E2EWindow;
    e2eWindow.__openBookingFormForE2E = () => setIsBookingFormOpen(true);
    e2eWindow.__closeBookingFormForE2E = () => setIsBookingFormOpen(false);

    return () => {
      delete e2eWindow.__openBookingFormForE2E;
      delete e2eWindow.__closeBookingFormForE2E;
    };
  }, []);

  return (
    <main id="main-content" className="min-h-screen">
      <Navbar onBookingClick={() => setIsBookingFormOpen(true)} />
      <Hero onBookingClick={() => setIsBookingFormOpen(true)} />
      
      

      <div className="render-on-scroll">
        <About />
      </div>
      {/* <Events /> */}
      {/* Seções */}
      {/* Hero, About, etc. */}
      {/* Usa versão compacta na Home */}
      <div className="render-on-scroll">
        <Accommodations compact />
      </div>
      <WaveDivider variant="line" color="#b2ab70" height={44} className="-mt-1 -mb-1" />
      <div className="render-on-scroll">
        <Highlights />
      </div>
      <WaveDivider variant="line" color="#b2ab70" height={44} className="-mt-1 -mb-1" />
      <div className="render-on-scroll">
        <ParallaxSection onBookingClick={() => setIsBookingFormOpen(true)} />
      </div>
      <BandSeparator height={12} color="#b2ab70" />
      <div className="render-on-scroll">
        <Footer />
      </div>

      {/* Modals and Floating Elements */}
      {bookingFormUsed && (
        <BookingForm
          isOpen={isBookingFormOpen}
          onClose={() => setIsBookingFormOpen(false)}
        />
      )}
      {eventsModalUsed && (
        <EventsModal
          isOpen={isEventsModalOpen}
          onClose={() => setIsEventsModalOpen(false)}
        />
      )}
      <PopButton onClick={() => setIsEventsModalOpen(true)} />
      <WhatsAppButton />
      <BackToTopButton />
    </main>
  );
}

export default HomePage;
