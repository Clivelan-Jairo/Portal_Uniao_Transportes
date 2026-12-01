import HeroSection from "./HeroSection";
import ClientCarousel from "./ClientCarousel";
import Infraestrutura from "./Infraestrutura";
import Unidades from "./Unidades";
import CidadesAtendidas from "./CidadesAtendidas";
import Services from "./Services";
import OurNumbers from "./OurNumbers";

function HomePage() {
  return (
    <>
      <HeroSection />
      <ClientCarousel />
      <OurNumbers />
      <Infraestrutura />
      <Unidades />
      <CidadesAtendidas />
      <Services />
    </>
  );
}

export default HomePage;
