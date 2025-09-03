import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";

const GsapTimeline = () => {
  const boxRef = useRef(null);
  const tlRef = useRef(null);

  // Initialize timeline only once
  useEffect(() => {
    tlRef.current = gsap.timeline({
      repeat: -1,
      yoyo: true,
      repeatDelay: 1,
      paused: true,
    });

    tlRef.current.to(boxRef.current, {
      x: 300,
      rotation: 360,
      duration: 2,
      backgroundColor: "tomato",
      borderRadius: "50%",
    });
  }, []);

  const handlePlay = () => {
    tlRef.current.play();
  };

  const handlePause = () => {
    tlRef.current.pause();
  };

  return (
    <div className="p-6">
      <div
        ref={boxRef}
        style={{
          width: 100,
          height: 100,
          background: "skyblue",
          marginBottom: 20,
        }}
      />
      <button
        onClick={handlePlay}
        className="px-4 py-2 bg-green-500 text-white rounded"
      >
        Play
      </button>
      <button
        onClick={handlePause}
        className="px-4 py-2 bg-red-500 text-white rounded ml-2"
      >
        Pause
      </button>
    </div>
  );
};

export default GsapTimeline;
