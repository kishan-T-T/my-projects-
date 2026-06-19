import Navbar from "../components/Navbar";
import SEO from "../components/SEO";
import Hero from "../components/Hero";
import Services from "../components/Services";
import Fleet from "../components/Fleet";
import PriceList from "../components/PriceList";
import PopularRoutes from "../components/PopularRoutes";
import TourPackages from "../components/TourPackages";
import WhyChooseUs from "../components/WhyChooseUs";
import Stats from "../components/Stats";
import About from "../components/About";
import Testimonials from "../components/Testimonials";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <SEO
        title="Best Taxi & Tour Packages in Udupi & Manipal"
        description="Book premium cab service, taxi rental, and standard tour packages in Udupi, Manipal, Mangalore with Umesh Krishna Travels. 24/7 service, transparent pricing."
        keywords="Umesh Krishna Travels, cab booking Udupi, taxi service Manipal, tour packages Karnataka, car rental Udupi, travel agency Udupi, Mangalore airport taxi, Murudeshwar tour, Udupi temple travel, car hire Manipal"
      />
      <Navbar />
      <Hero />
      <Stats />
      <Services />
      <Fleet />
      <PriceList />
      <PopularRoutes />
      <TourPackages />
      <WhyChooseUs />
      <About />
      <Testimonials />
      <Contact />
      <Footer />
    </div>
  );
}