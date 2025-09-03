import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const GsapTo = () => {
  const container = useRef(null);

  useGSAP(() => {
    gsap.fromTo("#box", 
        {rotation: 360, 
            x: 0,
             duration: 2,
             yoyo: true, 
             repeat: -1,
             ease:"elastic",},{
             rotation: 360, 
            x: 250,
            borderRadius:"100%",
             duration: 2,
             yoyo: true, 
             repeat: -1,
             ease:"expo.inOut",
            });
  }, { scope: container });
  return (
    <div ref={container} className="flex gap-4 p-4">
      <div
        id="box"
        className="w-24 h-24 bg-red-500 flex items-center justify-center text-white font-bold rounded shadow"
      >
        Box 1
      </div>
      <div 
      id="box"className="w-24 h-24 bg-green-500 flex items-center justify-center text-white font-bold rounded shadow">
        Box 2
      </div>
      <div id="box" className="w-24 h-24 bg-blue-500 flex items-center justify-center text-white font-bold rounded shadow">
        Box 3
      </div>
    </div>
  );
};

export default GsapTo;
