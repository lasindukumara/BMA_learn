import React, { FC, useState } from "react";
import { BsChevronDown, BsChevronUp } from "react-icons/bs";
import { MdOutlineOndemandVideo } from "react-icons/md";

type Props = {
  data: any[];
  activeVideo?: number;
  setActiveVideo?: (index: number) => void;
  isDemo?: boolean;
};

const CourseContentList: FC<Props> = ({ data = [], activeVideo, setActiveVideo, isDemo }) => {
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set<string>());

  // Extract unique sections
  const videoSections: string[] = [...new Set<string>(data?.map((item: any) => item.videoSection))];

  const toggleSection = (section: string) => {
    const newVisibleSections = new Set(visibleSections);
    if (newVisibleSections.has(section)) {
      newVisibleSections.delete(section);
    } else {
      newVisibleSections.add(section);
    }
    setVisibleSections(newVisibleSections);
  };

  return (
    <div className={`w-full flex flex-col gap-4 mt-6 ${!isDemo && 'lg:sticky lg:top-24 h-fit'}`}>
      {videoSections.map((section: string) => {
        const isSectionVisible = visibleSections.has(section);
        
        // Filter videos belonging to this section
        const sectionVideos = data.filter((item: any) => item.videoSection === section);
        const sectionVideoCount = sectionVideos.length;
        
        // Calculate section duration
        const totalMinutes = sectionVideos.reduce((total: number, item: any) => total + (item.videoLength || 0), 0);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        const durationString = hours > 0 ? `${hours}h ${minutes}m` : `${minutes} mins`;

        return (
          <div 
            key={section}
            className="border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900/50 transition-all duration-200 shadow-sm"
          >
            {/* Section Header Accordion Trigger */}
            <div 
              className="w-full flex justify-between items-center p-4 cursor-pointer select-none bg-slate-50 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-900/60 transition-colors"
              onClick={() => toggleSection(section)}
            >
              <div className="flex flex-col gap-1 pr-4">
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">
                  {section}
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <span>{sectionVideoCount} {sectionVideoCount === 1 ? 'Lesson' : 'Lessons'}</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                  <span>{durationString}</span>
                </span>
              </div>
              <div className="text-slate-600 dark:text-slate-400 p-1.5 rounded-lg bg-white dark:bg-slate-900 shadow-sm border border-gray-100 dark:border-slate-800">
                {isSectionVisible ? <BsChevronUp size={16} /> : <BsChevronDown size={16} />}
              </div>
            </div>
            
            {/* Section Videos List */}
            {isSectionVisible && (
              <div className="divide-y divide-gray-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
                {sectionVideos.map((item: any) => {
                  // Find the absolute index of this item in the original data array
                  const globalVideoIndex = data.findIndex((d: any) => d._id === item._id);
                  const isCurrentActive = globalVideoIndex === activeVideo;
                  
                  const itemHours = Math.floor(item.videoLength / 60);
                  const itemMins = item.videoLength % 60;
                  const itemDuration = itemHours > 0 ? `${itemHours}h ${itemMins}m` : `${itemMins} mins`;

                  return (
                    <div
                      key={item._id}
                      onClick={() => !isDemo && setActiveVideo?.(globalVideoIndex)}
                      className={`w-full flex items-start gap-3 p-3.5 transition-all duration-150 relative group
                        ${isDemo ? 'cursor-default' : 'cursor-pointer'}
                        ${isCurrentActive 
                          ? "bg-cyan-500/5 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-medium" 
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300"
                        }
                      `}
                    >
                      {/* Active Indicator Bar */}
                      {isCurrentActive && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500 rounded-r" />
                      )}

                      <div className="mt-0.5 flex-shrink-0">
                        <MdOutlineOndemandVideo
                          size={20}
                          className={isCurrentActive ? "text-cyan-500" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-400"}
                        />
                      </div>
                      
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <h3 className={`text-sm break-words line-clamp-2 ${isCurrentActive ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-800 dark:text-slate-200'}`}>
                          {item.title}
                        </h3>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {itemDuration}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CourseContentList;