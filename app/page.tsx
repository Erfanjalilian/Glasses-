import Image from "next/image";
import HomeSlider from "@/app/components/HomeSlider"
import Features from "@/app/components/Features"

export default function Home() {
  return (
    <div>
      <HomeSlider />
      <Features />
    </div>
  );
}
