import Image from "next/image";
import HomeSlider from "@/app/components/HomeSlider"
import Features from "@/app/components/Features"
import Selected from "@/app/components/SelectedSaleItems"

export default function Home() {
  return (
    <div>
      <HomeSlider />
      <Features />
      <Selected />
    </div>
  );
}
