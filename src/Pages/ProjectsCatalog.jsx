import Footer from "../Components/Site/Footer";
import Navbar from "../Components/Site/Navbar";
import Works from "../Components/Site/Works";

export default function ProjectsCatalog() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <main className="pt-16">
        <Works catalog />
      </main>
      <Footer />
    </div>
  );
}
