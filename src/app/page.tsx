"use client";
import React, { FC, useState } from "react";
import Heading from "./utils/Heading";
import Header from "./components/Header";
import Home from "./components/Route/Home";
import Footer from "./components/Footer";
import { redirect } from "next/navigation";

const Page: FC = () => {
  const [open, setOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(0);
  const [route, setRoute] = useState("Login");
  redirect("/Courses");
  return (
    <div>
      <Heading
        title="Learn | Brightminds Academy"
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
        <Home />

      </div>
      {/* <Hero />
      <Courses /> */}
      <Footer />
    </div>
  );
};
export default Page;
