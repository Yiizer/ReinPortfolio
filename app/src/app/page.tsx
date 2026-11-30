import Hero from "@/components/home/Hero";
import WorkStage from "@/components/home/WorkStage";
import AlsoBuilt from "@/components/home/AlsoBuilt";
import SpecSheet from "@/components/home/SpecSheet";
import ContactBand from "@/components/home/ContactBand";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <WorkStage />
        <AlsoBuilt />
        <SpecSheet />
        <ContactBand />
      </main>
      <Footer />
    </>
  );
}
