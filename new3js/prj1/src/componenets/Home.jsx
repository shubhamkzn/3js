// src/pages/Home.jsx
import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import worldVideo from "../assets/world.mp4"; // import your video

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const Home = () => {
  const wrapperRef = useRef(null);   // ScrollSmoother wrapper
  const contentRef = useRef(null);   // ScrollSmoother content
  const videoRef = useRef(null);

  useEffect(() => {
    if (!wrapperRef.current || !contentRef.current || !videoRef.current) return;

    // Play video (autoplay policies)
    videoRef.current.play().catch(() => {
      // ignore autoplay blocked errors; user can still interact to start
    });

    // Use gsap.context to scope selectors/animations and make cleanup reliable
    const ctx = gsap.context(() => {
      // create smoother
      const smoother = ScrollSmoother.create({
        wrapper: wrapperRef.current,
        content: contentRef.current,
        smooth: 1.6,             // higher = smoother inertia (tune to taste)
        effects: true,
        normalizeScroll: true,
        smoothTouch: 0.1,
      });

      // Performance-ready initial set: animate transforms only
      gsap.set(videoRef.current, {
        scale: 0.6,                       // start small
        transformOrigin: "50% 50%",
        willChange: "transform",
        force3D: true,
      });

      // scale up smoothly as the user scrolls
      gsap.to(videoRef.current, {
        scale: 1.7,                       // end scale
        ease: "none",
        scrollTrigger: {
          trigger: videoRef.current,
          start: "top center",            // when top of video hits center of viewport
          end: "+=1000",                  // length of the scroll range (tune this)
          scrub: 0.6,                     // fractional scrub gives smooth interpolation
          // markers: true,               // enable while debugging
        },
      });

      // Optional: subtle rotate & slight y-translate for parallax feel (still transform only)
      gsap.to(videoRef.current, {
        rotate: 0.8,
        y: -60,
        ease: "none",
        scrollTrigger: {
          trigger: videoRef.current,
          start: "top center",
          end: "+=1000",
          scrub: 0.8,
        },
      });

      // IMPORTANT: refresh ScrollTrigger on images/video loaded or resize
      const onLoadedMetadata = () => ScrollTrigger.refresh();
      videoRef.current.addEventListener("loadedmetadata", onLoadedMetadata);
    }, wrapperRef);

    // cleanup
    return () => {
      ctx.revert(); // reverts GSAP context animations
      const s = ScrollSmoother.get();
      if (s) s.kill(true);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      id="smooth-wrapper"
      className=" overflow-hidden bg-black"
      /* wrapper must hide native overflow for ScrollSmoother */
    >
      <div
        ref={contentRef}
        id="smooth-content"
        className="min-h-[4000px] relative"
        /* give plenty of scroll area: tune min-h to change scroll length */
      >

          <h1 className="text-6xl md:text-7xl font-extrabold text-white text-center">
            Hello  
          </h1>

        <div className="flex justify-center py-40">
          <video
            ref={videoRef}
            src={worldVideo}
            autoPlay
            loop
            muted
            playsInline
            className="w-full max-w-4xl rounded-3xl shadow-2xl border-4 border-purple-600 transform"
            style={{
              // performance hints: make sure only transform changes
              willChange: "transform",
              backfaceVisibility: "hidden",
              // Keep layout stable: width controlled by CSS, visual scaling by transform
            }}
          />
        </div>

       

          <h1 className="text-6xl md:text-7xl font-extrabold text-white text-center">
             World 
          </h1>
      </div>
    </div>
  );
};

export default Home;
