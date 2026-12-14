import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Timeline from '@/components/sections/Timeline';
import Projects from '@/components/sections/Projects';
import ContribGraph from '@/components/sections/ContribGraph';
import Skills from '@/components/sections/Skills';
import Contact from '@/components/sections/Contact';
import ChatWidget from '@/components/chat/ChatWidget';

export default function Home() {
    return (
        <>
            <Header />
            <main>
                <Hero />
                <About />
                <Timeline />
                <Projects />
                <ContribGraph />
                <Skills />
                <Contact />
            </main>
            <Footer />
            <ChatWidget />
        </>
    );
}
