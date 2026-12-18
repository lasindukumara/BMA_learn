import Link from "next/link";
import React from "react";

export const navItemsData = [
  // {
  //   name: "Home",
  //   url: "/",
  // },
  // {
  //   name: "Dashboard",
  //   url: "/Dashboard",
  // },
  {
    name: "Courses",
    url: "/Courses",
  },
];
type Props = {
  activeItem: number;
  isMobile: boolean;
};

const NavItems: React.FC<Props> = ({ activeItem, isMobile }) => {
  return (
    <>
      <div className="hidden md800:flex ">
        {navItemsData &&
          navItemsData.map((i, index) => (
            <Link href={i.url} key={index} passHref>
              <span
                className={`text-[18px] px-6 font-Poppins font-[400] ${activeItem === index
                  ? "text-[#37a39a] dark:text-[#37a39a]"
                  : "text-black dark:text-white"
                  }`}
              >
                {i.name}
              </span>
            </Link>
          ))}
      </div>

      {isMobile && (
        <div className="md800:hidden mt-5">
          {/* <div className="w-full text-center py-6">
            <Link href={"/"} passHref>
              <span
                className={
                  "text-[25px] font-Poppins font-[500] Otext-black dark:text-white"
                }
              >
                ELearning
              </span>
            </Link>
          </div> */}
          {navItemsData &&
            navItemsData.map((i, index) => (
              <Link href={i.url} key={index} passHref>
                <span
                  className={`block py-5 text-[18px] px-6 font-Poppins font-[400] ${activeItem === index
                    ? "text-[#37a39a] dark:text-[#37a39a]"
                    : "text-black dark:text-white"
                    }`}
                >
                  {i.name}
                </span>
              </Link>
            ))}
        </div>
      )}
    </>
  );
};

export default NavItems;
