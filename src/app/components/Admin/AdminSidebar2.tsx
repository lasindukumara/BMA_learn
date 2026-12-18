"use client";
import { FC, JSX, useEffect, useState } from "react";
import { Sidebar as ProSidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography } from "@mui/material";
//import "react-pro-sidebar/dist/css/styles.css";
import {
  HomeOutlinedIcon,
  ArrowForwardIosIcon,
  ArrowBackIosIcon,
  PeopleOutlinedIcon,
  ReceiptOutlinedIcon,
  BarChartOutlinedIcon,
  MapOutlinedIcon,
  GroupsIcon,
  OndemandVideoIcon,
  VideoCallIcon,
  WebIcon,
  QuizIcon,
  WysiwygIcon,
  ManageHistoryIcon,
  SettingsIcon,
  ExitToAppIcon,
} from "./Icon";
import avatarDefault from "../../../../public/avatar.webp";
import { useSelector } from "react-redux";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";

interface ItemProps {
  title: string;
  to: string;
  icon: JSX.Element;
  selected: string;
  setSelected: any;
}

const Item: FC<ItemProps> = ({ title, to, icon, selected, setSelected }) => {
  return (
    <MenuItem
      active={selected === title}
      onClick={() => setSelected(title)}
      icon={icon}
    >
      <Link href={to} className="flex items-center gap-2">
        <Typography className="!text-[16px] !font-Poppins">{title}</Typography>
      </Link>
    </MenuItem>
  );
};

const Sidebar2: FC = () => {
  const { user } = useSelector((state: any) => state.auth);
  const [logout, setLogout] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selected, setSelected] = useState("Dashboard");
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <ProSidebar collapsed={isCollapsed}>
        <Menu>
          <MenuItem
            icon={
              <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                {isCollapsed ? <ArrowForwardIosIcon /> : <ArrowBackIosIcon />}
              </IconButton>
            }
            style={{ marginBottom: "10px" }}
          >
            {!isCollapsed && (
              <Box display="flex" alignItems="center" gap={2}>
                <Image
                  src={avatarDefault}
                  alt="User Avatar"
                  width={40}
                  height={40}
                />
                <Typography className="!font-Poppins !text-[16px]">
                  {user?.name || "Admin"}
                </Typography>
              </Box>
            )}
          </MenuItem>

          {/* Navigation Items */}
          <Item
            title="Dashboard"
            to="/Admin/Dashboard"
            icon={<HomeOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />
                  <Item
            title="Dashboard"
            to="/Admin/Dashboard"
            icon={<HomeOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          
          <Item
            title="invoices"
            to="/Admin/invoices"
            icon={<ReceiptOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />
          <Item
            title="Create Course"
            to="/Admin/Dashboard/Create.Course"
            icon={<VideoCallIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Courses"
            to="/Admin/Courses"
            icon={<OndemandVideoIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Users"
            to="/Admin/Users"
            icon={<PeopleOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Manage team"
            to="/Admin/team"
            icon={<GroupsIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Reports"
            to="/admin/reports"
            icon={<ReceiptOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          {/* <Item
            title="Dashboard"
            to="/admin/dashboard"
            icon={<HomeOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          /> */}

          {/* <Item
            title="Forward"
            to="/admin/forward"
            icon={<ArrowForwardIosIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Back"
            to="/admin/back"
            icon={<ArrowBackIosIcon />}
            selected={selected}
            setSelected={setSelected}
          /> */}

          {/* <Item
            title="Users"
            to="/admin/users"
            icon={<PeopleOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          /> */}

          {/* <Item
            title="Reports"
            to="/admin/reports"
            icon={<ReceiptOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          /> */}

          <Item
            title="Analytics"
            to="/Admin/Courses-analytics"
            icon={<BarChartOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Location"
            to="/admin/location"
            icon={<MapOutlinedIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          {/* <Item
            title="Create Course"
            to="/Admin/Dashboard/Create.Course"
            icon={<VideoCallIcon />}
            selected={selected}
            setSelected={setSelected}
          /> */}

          <Item
            title="Hero"
            to="/Admin/Hero"
            icon={<WebIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Quizzes"
            to="/Admin/F&Q"
            icon={<QuizIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Categories"
            to="/Admin/Categories"
            icon={<WysiwygIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Users-analytics"
            to="/Admin/Users-analytics"
            icon={<ManageHistoryIcon />}
            selected={selected}
            setSelected={setSelected}
          />
          <Item
            title="OrdersAnalytics"
            to="/Admin/Orders-analytics"
            icon={<ManageHistoryIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Settings"
            to="/admin/settings"
            icon={<SettingsIcon />}
            selected={selected}
            setSelected={setSelected}
          />

          <Item
            title="Logout"
            to="/logout"
            icon={<ExitToAppIcon />}
            selected={selected}
            setSelected={setSelected}
          />
          {/* Add more items as needed */}
        </Menu>
      </ProSidebar>
    </Box>
  );
};
export default Sidebar2;
