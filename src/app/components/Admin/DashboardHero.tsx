import React, { useState } from "react";
import DashboardHeader from "../../components/Admin/DashboardHeaders";
import DashboardWidgets from "../../components/Admin/Widgets/DashboardWidgets";

type Props = {
  isDashboard?: boolean;
};

const DashboardHero: React.FC<Props> = ({ isDashboard }) => {
  const [open, setOpen] = useState(false);

  return <div>{isDashboard && <DashboardWidgets open={open} value={0} />}</div>;
};

export default DashboardHero;
