import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);

const navItems = [
  { text: "Home", scramble: "Home" },
  { text: "About", scramble: "About" },
  { text: "Contact", scramble: "Contact" },
];

const Navbar = () => {
  const refs = useRef([]);

  // Initialize refs array
  refs.current = [];

  const addToRefs = (el) => {
    if (el && !refs.current.includes(el)) refs.current.push(el);
  };

  const handleHover = (index) => {
    gsap.to(refs.current[index], {
      scrambleText: {
        text: navItems[index].scramble,
        chars: `${navItems[index].scramble}`,
        speed: 0.5,
      },
      duration: 1.5,
    });
  };

  return (
    <div className="bg-gray-800 p-4">
      <div className="container mx-auto flex items-center justify-between">
        <div className="text-white font-bold text-xl">Logo</div>

        <div className="flex space-x-4 items-center">
          {navItems.map((item, index) => (
            <a
              key={index}
              href="#"
              ref={addToRefs}
              className="text-gray-300 hover:text-white transition-colors duration-300"
              onMouseEnter={() => handleHover(index)}
            >
              {item.text}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
