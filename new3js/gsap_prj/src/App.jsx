import React, { useRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from "./assets/pages/Home.jsx";
import Project from "./assets/pages/Projects.jsx";
import Agence from "./assets/pages/Agence.jsx";
import Stairs from './assets/pages/components/common/Stairs.jsx';
import Navbar from './assets/pages/components/navbar/Navbar.jsx';
import FullScreenNav from './assets/pages/components/navbar/FullScreenNav.jsx';
const App = () => {

  return (
    <>
    <div className='overflow-x-hidden'>
        <Navbar/>
        <FullScreenNav/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Project />} />
        <Route path="/agence" element={<Agence />} />
      </Routes>
    </div>
    </>
  );
};

export default App;
