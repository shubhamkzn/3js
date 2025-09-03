import React from "react";
import Cube from "./components/cube/Cube";

const App = () => {
  return (
    <div id="canvas-container" style={{ width: "100vw", height: "100vh" }}>
      <Cube />
    </div>
  );
};

export default App;
