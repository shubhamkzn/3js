import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';

const root = ReactDOM.createRoot(document.querySelector('#root'));
const App = () => (
  <Canvas>
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="red" />
    </mesh>
  </Canvas>
);

root.render(<App />);
