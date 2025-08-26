import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Java",
    learners: "12M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
  },
  {
    name: "Python",
    learners: "15M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  },
  {
    name: "C",
    learners: "10M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg",
  },
  {
    name: "C++",
    learners: "9M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg",
  },
  {
    name: "C#",
    learners: "7M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg",
  },
  {
    name: "JavaScript",
    learners: "18M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
  },
  {
    name: "TypeScript",
    learners: "6M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  },
  {
    name: "Go",
    learners: "3M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original.svg",
  },
  {
    name: "PHP",
    learners: "8M learners",
    img: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg",
  },
];

const VISIBLE_CARDS = 5;

const PopularCategoriesSlider = () => {
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  const scroll = (direction) => {
    if (scrollRef.current) {
      const card = scrollRef.current.querySelector(".category-card");
      if (!card) return;
      const cardWidth = card.offsetWidth + 16; // 16px gap
      const scrollAmount = cardWidth * VISIBLE_CARDS;
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      let scrollTo;
      if (direction === "left") {
        scrollTo = Math.max(0, scrollLeft - scrollAmount);
      } else {
        scrollTo = Math.min(
          scrollWidth - clientWidth,
          scrollLeft + scrollAmount
        );
      }
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  const handleCardClick = (name) => {
    navigate(`/course-list/${encodeURIComponent(name)}`);
  };

  return (
    <section className="w-full py-10 bg-white">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 px-4 md:px-0 text-center max-w-6xl mx-auto">
        Learn from popular categories in India
      </h2>
      <div className="relative flex items-center max-w-6xl mx-auto">
        {/* Left Arrow */}
        <button
          className="hidden md:flex absolute left-0 z-10 bg-white rounded-full shadow-md p-2 -ml-4"
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          type="button"
        >
          <span className="text-2xl">&#8592;</span>
        </button>
        {/* Slider */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto no-scrollbar px-4 md:px-0 scroll-smooth w-full"
          style={{ scrollBehavior: "smooth", scrollSnapType: "x mandatory" }}
        >
          {categories.map((cat, idx) => (
            <div
              key={cat.name}
              className="category-card flex-shrink-0 flex flex-col items-center bg-gray-50 rounded-xl py-6 px-3 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow duration-200 scroll-snap-align-start cursor-pointer"
              style={{
                minWidth: "200px",
                maxWidth: "200px",
                scrollSnapAlign: "start",
              }}
              onClick={() => handleCardClick(cat.name)}
            >
              <img
                src={cat.img}
                alt={cat.name}
                className="w-14 h-14 object-contain mb-3"
                draggable={false}
                loading="lazy"
              />
              <div className="text-base font-bold text-gray-900 mb-1 text-center">
                {cat.name}
              </div>
              <div className="text-gray-600 text-sm text-center">
                {cat.learners}
              </div>
            </div>
          ))}
        </div>
        {/* Right Arrow */}
        <button
          className="hidden md:flex absolute right-0 z-10 bg-white rounded-full shadow-md p-2 -mr-4"
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          type="button"
        >
          <span className="text-2xl">&#8594;</span>
        </button>
      </div>
    </section>
  );
};

export default PopularCategoriesSlider;
