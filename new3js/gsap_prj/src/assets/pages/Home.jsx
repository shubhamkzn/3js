import React from 'react'
import Video from './components/Home/Video'
import HomeHeroText from "../pages/components/Home/HomeHero"
import HomeBottom from "../pages/components/Home/HomeBottom"
import Navbar from './components/navbar/Navbar'

const Home = () => {


  return (
    <div className='text-white'>
      
      <div className='h-screen w-screen fixed'>
        <Video />
      </div>
      <div className='h-screen w-screen relative pb-5 overflow-hidden flex flex-col justify-between'>
        <HomeHeroText />
        <HomeBottom />
      </div>
    </div>
  )
}

export default Home
