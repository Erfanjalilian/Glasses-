"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import sliderData from "@/data/slider.json";

type Slide = {
  id: string;
  image: string;
  link: string;
};

export default function HomeSlider() {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      direction: "rtl",
      align: "start",
    },
    [
      Autoplay({
        delay: 2000,
        stopOnInteraction: false,
      }),
    ]
  );

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    onSelect();

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = () => {
    emblaApi?.scrollPrev();
  };

  const scrollNext = () => {
    emblaApi?.scrollNext();
  };

  return (
    <section
      dir="rtl"
      className="relative w-full overflow-hidden"
    >
      <div
        className="overflow-hidden"
        ref={emblaRef}
      >
        <div className="flex">
          {(sliderData as Slide[]).map((slide) => (
            <div
              key={slide.id}
              className="min-w-0 flex-[0_0_100%]"
            >
              <Link
                href={slide.link}
                className="block"
              >
                <div
                  className="
                    relative
                    h-[180px]
                    sm:h-[250px]
                    md:h-[400px]
                    lg:h-[500px]
                    xl:h-[550px]
                    w-full
                  "
                >
                  <Image
                    src={slide.image}
                    alt="slider"
                    fill
                    priority
                    className="object-cover"
                    sizes="100vw"
                  />
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Left Arrow */}
      <button
        onClick={scrollPrev}
        className="
          absolute
          left-2
          md:left-5
          top-1/2
          -translate-y-1/2
          z-10
          text-cyan-300
          hover:text-cyan-500
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8 md:h-12 md:w-12"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      {/* Right Arrow */}
      <button
        onClick={scrollNext}
        className="
          absolute
          right-2
          md:right-5
          top-1/2
          -translate-y-1/2
          z-10
          text-cyan-300
          hover:text-cyan-500
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8 md:h-12 md:w-12"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      {/* Dots */}
      <div
        className="
          absolute
          bottom-4
          left-1/2
          z-10
          flex
          -translate-x-1/2
          gap-3
        "
      >
        {sliderData.map((_, index) => (
          <button
            key={index}
            onClick={() =>
              emblaApi?.scrollTo(index)
            }
            className={`h-2.5 w-2.5 rounded-full transition-all ${
              selectedIndex === index
                ? "bg-black"
                : "bg-gray-400"
            }`}
          />
        ))}
      </div>
    </section>
  );
}