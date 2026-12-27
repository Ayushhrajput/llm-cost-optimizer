import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/Navbar";

export default function Home() {
  return <main className="min-h-screen"><Navbar/><Hero/><HowItWorks/><Footer/></main>;
}
