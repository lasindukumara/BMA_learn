"use client";
import React, { FC, useState } from "react";
import Heading from "./utils/Heading";
import Header from "./components/Header";
// import Hero from "./components/Route/Hero";
import Hero from "./components/Route/Hero";
import Courses from "./components/Route/Courses";
import Reviews from "./components/Route/Reviews";
import Faq from "./components/Route/FAQ";
import Footer from "./components/Footer";
import GrowthPath from "./components/Route/GrowthPath";


const Page: FC = () => {
  const [open, setOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(0);
  const [route, setRoute] = useState("Login");

  return (
    <div>
      <Heading
        title="Learn|Brightminds Academy"
        description="Welcome to Brightminds Academy, your gateway to knowledge and innovation."
        keywords="Brightminds, Academy, Education, Learning, Courses, Reviews, FAQ, Growth Path sri lanka, Academy, Brightminds Academy, Brightminds Academy Sri Lanka, Brightminds Academy Courses, Brightminds Academy Reviews, Brightminds Academy FAQ, Brightminds Academy Growth Path"
      /> <div className="h-screen">
        <Header
          open={open}
          setOpen={setOpen}
          activeItem={activeItem}
          setRoute={setRoute}
          route={route}
        />



      </div>
      {/* <Hero />
      <Courses /> */}
      <Footer />
    </div>
  );
};
export default Page;
