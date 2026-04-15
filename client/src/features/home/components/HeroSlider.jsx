import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Images
import SlideOne from "../../../assets/slideOne.jpeg";
import SlideTwo from "../../../assets/sildeTwo.jpeg";
import SlideThree from "../../../assets/RayanSlide.jpeg";

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      image: SlideOne,
      alt: "Slide 1",
    },
    {
      image: SlideTwo,
      alt: "Slide 2",
    },
    {
      image: SlideThree,
      alt: "Slide 3",
    },
  ];

  // Auto-slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div className="relative w-full h-[300px] sm:h-[400px] md:h-[500px] lg:h-[600px] xl:h-[650px] rounded-lg sm:rounded-xl md:rounded-2xl overflow-hidden mb-4 sm:mb-6 md:mb-8 shadow-2xl">
      {/* Slides Container */}
      <div className="relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            {/* Image */}
            <img
              src={slide.image}
              alt={slide.alt}
              className="w-full h-full object-contain"
              loading={index === 0 ? "eager" : "lazy"}
            />

            {/* Gradient Overlay (optional - for better text visibility if needed) */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </div>
        ))}
      </div>

      {/* Navigation Buttons - Hidden on mobile, visible on tablet and up */}
      <button
        onClick={prevSlide}
        className="hidden sm:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 items-center justify-center"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(10px)",
          color: "white",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.3)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.2)";
        }}
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} className="sm:w-7 sm:h-7" />
      </button>

      <button
        onClick={nextSlide}
        className="hidden sm:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 items-center justify-center"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(10px)",
          color: "white",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.3)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.2)";
        }}
        aria-label="Next slide"
      >
        <ChevronRight size={24} className="sm:w-7 sm:h-7" />
      </button>

      {/* Dots Indicator - Responsive sizing */}
      <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2 sm:gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all duration-300 rounded-full ${
              index === currentSlide
                ? "w-8 sm:w-10 md:w-12 h-2 sm:h-2.5 md:h-3"
                : "w-2 sm:w-2.5 md:w-3 h-2 sm:h-2.5 md:h-3 hover:scale-125 active:scale-110"
            }`}
            style={{
              backgroundColor:
                index === currentSlide ? "white" : "rgba(255, 255, 255, 0.5)",
            }}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Mobile Touch Indicators (Small chevrons at edges for mobile users) */}
      <div className="sm:hidden absolute inset-y-0 left-0 w-16 flex items-center justify-start pl-2 z-20 pointer-events-none">
        <div
          className="p-1.5 rounded-full"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(5px)",
          }}
        >
          <ChevronLeft size={16} className="text-white/70" />
        </div>
      </div>
      <div className="sm:hidden absolute inset-y-0 right-0 w-16 flex items-center justify-end pr-2 z-20 pointer-events-none">
        <div
          className="p-1.5 rounded-full"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(5px)",
          }}
        >
          <ChevronRight size={16} className="text-white/70" />
        </div>
      </div>

      {/* Touch/Swipe Area for Mobile */}
      <div
        className="sm:hidden absolute inset-0 z-20"
        onTouchStart={(e) => {
          const touchStartX = e.touches[0].clientX;
          const handleTouchEnd = (endEvent) => {
            const touchEndX = endEvent.changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > 50) {
              // Minimum swipe distance
              if (diff > 0) {
                nextSlide();
              } else {
                prevSlide();
              }
            }

            document.removeEventListener("touchend", handleTouchEnd);
          };

          document.addEventListener("touchend", handleTouchEnd);
        }}
      />

      {/* Slide Counter - Small indicator showing current/total */}
      <div
        className="absolute top-3 sm:top-4 right-3 sm:right-4 z-30 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(10px)",
          color: "white",
        }}
      >
        {currentSlide + 1} / {slides.length}
      </div>
    </div>
  );
}
