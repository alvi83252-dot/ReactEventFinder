import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import EventFinder from "./EventFinder";
import "./App.css";
import image1 from '/assets/image1.png';
import image2 from '/assets/image2.png';
import image3 from '/assets/image3.png';
import video2 from '/assets/Video2.mp4';
import video3 from '/assets/Video3.mp4';

function App() {
  return (
    <Router>
      <Routes>
        {/* Start with EventFinder as the default page */}
        <Route path="/" element={<EventFinder />} />

        {/* You can add more routes here if needed */}
        {/* <Route path="/about" element={<About />} /> */}
      </Routes>
    </Router>
  );
}

export default App;
