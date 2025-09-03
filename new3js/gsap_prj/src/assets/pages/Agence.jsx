import React from 'react'
import {useRef} from "react";
import { useGSAP } from '@gsap/react';
import {ScrollTrigger} from 'gsap/all';
import gsap from 'gsap';
gsap.registerPlugin(ScrollTrigger)
const Agence = () => {

  const imgDivRef=useRef(null);
  const imgRef=useRef(null);
  // hook to run gsap
  useGSAP(()=>{
    gsap.to(imgDivRef.current,{
      scrollTrigger:{
        trigger:imgDivRef.current,
        start:'top 36%',
        end:'top -70%',
        pin:true,
         pinSpacing: true,
        pinReparent: true,
        pinType: 'transform',
        scrub: 1, // smooth scrubbing with 1s easing
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate:(element)=>{
          let imgIdx;
          if(element.progress<1){
    imgIdx=Math.round(element.progress*imageArray.length);
  }
  else{
    imgIdx=imageArray.length-1;
  }
  imgRef.current.src=imageArray[imgIdx];
       
        }
      }
    })
  })
  const imageArray = [
    'https://k72.ca/uploads/teamMembers/Carl_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/Olivier_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/Lawrence_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/HugoJoseph_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/ChantalG_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/MyleneS_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/SophieA_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/Claire_480x640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/Michele_480X640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/MEL_480X640-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/CAMILLE_480X640_2-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/MAXIME_480X640_2-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/MEGGIE_480X640_2-480x640.jpg',
    'https://k72.ca/uploads/teamMembers/joel_480X640_3-480x640.jpg',
  ]
  
  return (
    <>
    <div>
      <div ref={imgDivRef} className='absolute overflow-hidden lg:h-[20vw] h-[30vw] lg:rounded-3xl rounded-xl lg:w-[15vw] w-[25vw] lg:top-96 top-80 lg:left-[30vw] left-[30vw]'>
        <img ref={imgRef} className='h-full w-full object-cover ' src="https://k72.ca/uploads/teamMembers/Carl_480x640-480x640.jpg" alt="" />
      </div>
    <div className='relative font-font2 '>
      <div className='lg:mt-[55vh] mt-[30vh]'>
      <h1 className=' text-[20vw] text-center uppercase leading-[18vw]'> Soixan7e
Douze</h1>
</div>
<div className='lg:pl-[40%] lg:mt-20 mt-4 p-3'>
  <p className='lg:text-6xl text-xl leading-tight '> &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; Notre curiosité nourrit notre créativité. On reste humbles et on dit non aux gros egos, même le vôtre. Une marque est vivante. Elle a des valeurs, une personnalité, une histoire. Si on oublie ça, on peut faire de bons chiffres à court terme, mais on la tue à long terme. C’est pour ça qu’on s’engage à donner de la perspective, pour bâtir des marques influentes.</p>
</div>
    </div>
    </div>
    </>

  )
}

export default Agence