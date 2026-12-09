import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import Loader from './components/Loader/Loader';
import Background from './components/Background/Background';
import Cursor from './components/Cursor/Cursor';
import Navigation from './components/Navigation/Navigation';
import Hero from './components/Hero/Hero';
import Stats from './components/Stats/Stats';
import Experience from './components/Experience/Experience';
import Projects from './components/Projects/Projects';
import AI from './components/AI/AI';
import About from './components/About/About';
import Services from './components/Services/Services';
import Skills from './components/Skills/Skills';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import ShatterReveal from './components/ShatterReveal/ShatterReveal';
import FloatingAvatar from './components/FloatingAvatar/FloatingAvatar';
import TouchFX from './components/TouchFX/TouchFX';

function App() {
  useSmoothScroll();
  const [loaded, setLoaded] = useState(false);
  const onLoaded = useCallback(() => setLoaded(true), []);

  // Recalculate scroll positions once fonts and images have settled
  useEffect(() => {
    if (!loaded) return;
    ScrollTrigger.refresh();
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    document.fonts?.ready.then(onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, [loaded]);

  return (
    <>
      {!loaded && <Loader onComplete={onLoaded} />}
      <Background />
      <Cursor />
      <TouchFX />
      <Navigation visible={loaded} />
      <FloatingAvatar visible={loaded} />

      <main>
        <Hero ready={loaded} />
        <Stats />
        {/* Each section breaks through an ice sheet as it scrolls in */}
        <ShatterReveal>
          <Projects />
        </ShatterReveal>
        <ShatterReveal>
          <Experience />
        </ShatterReveal>
        <ShatterReveal>
          <AI />
        </ShatterReveal>
        <ShatterReveal>
          <About />
        </ShatterReveal>
        <ShatterReveal>
          <Services />
        </ShatterReveal>
        <ShatterReveal>
          <Skills />
        </ShatterReveal>
        <ShatterReveal>
          <Contact />
        </ShatterReveal>
      </main>

      <Footer />
    </>
  );
}

export default App;
