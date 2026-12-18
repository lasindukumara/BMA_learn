"use client";
import React, { useEffect, useState } from "react";
import "./Loader.css";


export const LoaderCircle = () => {
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="loader"></div>
    </div>
  );
};

// Main Page Loader with Brain Animation
export const BrainLoader = () => (
  <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center z-50">
    <div className="text-center">
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="absolute inset-0 border-4 border-indigo-200 rounded-full animate-pulse"></div>
        <div className="absolute inset-2 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-4 bg-indigo-600 rounded-full flex items-center justify-center">
          <svg
            className="w-10 h-10 text-white animate-pulse"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
          </svg>
        </div>
      </div>
      <h2 className="text-2xl font-bold text-indigo-900 mb-2 animate-pulse">
        Brightmind Academy
      </h2>
      <p className="text-indigo-600">Loading your learning experience...</p>
    </div>
  </div>
);

// Spinner Loader (for buttons and small areas)
type SpinnerSize = "sm" | "md" | "lg";
type SpinnerColor = "indigo" | "blue" | "white";

interface SpinnerLoaderProps {
  size?: SpinnerSize;
  color?: SpinnerColor;
}

export const SpinnerLoader: React.FC<SpinnerLoaderProps> = ({
  size = "md",
  color = "indigo",
}) => {
  const sizes: Record<SpinnerSize, string> = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  const colors: Record<SpinnerColor, string> = {
    indigo: "border-indigo-600 border-t-transparent",
    blue: "border-blue-600 border-t-transparent",
    white: "border-white border-t-transparent",
  };

  return (
    <div
      className={`${sizes[size]} ${colors[color]} rounded-full animate-spin`}
    ></div>
  );
};

// Dots Loader
type DotsColor = "indigo" | "blue" | "purple";

interface DotsLoaderProps {
  color?: DotsColor;
}

export const DotsLoader: React.FC<DotsLoaderProps> = ({ color = "indigo" }) => {
  const colorClasses: Record<DotsColor, string> = {
    indigo: "bg-indigo-600",
    blue: "bg-blue-600",
    purple: "bg-purple-600",
  };

  return (
    <div className="flex space-x-2">
      <div
        className={`w-3 h-3 ${colorClasses[color]} rounded-full animate-bounce`}
        style={{ animationDelay: "0ms" }}
      ></div>
      <div
        className={`w-3 h-3 ${colorClasses[color]} rounded-full animate-bounce`}
        style={{ animationDelay: "150ms" }}
      ></div>
      <div
        className={`w-3 h-3 ${colorClasses[color]} rounded-full animate-bounce`}
        style={{ animationDelay: "300ms" }}
      ></div>
    </div>
  );
};

// Progress Bar Loader
interface ProgressLoaderProps {
  progress?: number;
}

export const ProgressLoader: React.FC<ProgressLoaderProps> = ({
  progress = 0,
}) => (
  <div className="w-full max-w-md">
    <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
      <div
        className="bg-gradient-to-r from-indigo-500 to-blue-600 h-full transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
    <p className="text-center text-sm text-gray-600 mt-2">
      {progress}% Complete
    </p>
  </div>
);

// Skeleton Loader (for content loading)
type SkeletonType = "card" | "text";

interface SkeletonLoaderProps {
  type?: SkeletonType;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type = "card",
}) => {
  if (type === "card") {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  if (type === "text") {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-4/6"></div>
      </div>
    );
  }

  return null;
};

// Book Flip Loader
export const BookLoader = () => (
  <div className="flex flex-col items-center">
    <div className="relative w-16 h-20">
      <div className="absolute inset-0 bg-indigo-600 rounded-r-lg shadow-lg transform origin-left animate-[flip_1.5s_ease-in-out_infinite]"></div>
      <div className="absolute inset-0 bg-indigo-500 rounded-r-lg shadow-lg transform origin-left animate-[flip_1.5s_ease-in-out_infinite] delay-75"></div>
    </div>
    <p className="mt-4 text-indigo-700 font-medium">Loading course...</p>
    <style jsx>{`
      @keyframes flip {
        0%,
        100% {
          transform: rotateY(0deg);
        }
        50% {
          transform: rotateY(-180deg);
        }
      }
    `}</style>
  </div>
);

// Pulse Loader
export const PulseLoader = () => (
  <div className="flex space-x-2">
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="w-4 h-4 bg-indigo-600 rounded-full animate-pulse"
        style={{ animationDelay: `${i * 200}ms` }}
      ></div>
    ))}
  </div>
);

// Demo Component showing all loaders
// export default function LoaderShowcase() {
//   const [progress, setProgress] = React.useState(0);

//   React.useEffect(() => {
//     const interval = setInterval(() => {
//       setProgress((prev) => (prev >= 100 ? 0 : prev + 10));
//     }, 500);
//     return () => clearInterval(interval);
//   }, []);

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
//       <div className="max-w-6xl mx-auto">
//         <div className="text-center mb-12">
//           <h1 className="text-4xl font-bold text-indigo-900 mb-2">
//             Brightmind Academy Loaders
//           </h1>
//           <p className="text-gray-600">
//             Choose the perfect loader for your Next.js components
//           </p>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//           {/* Brain Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Brain Loader
//             </h3>
//             <div className="flex justify-center items-center h-40">
//               <div className="relative w-20 h-20">
//                 <div className="absolute inset-0 border-4 border-indigo-200 rounded-full animate-pulse"></div>
//                 <div className="absolute inset-2 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
//               </div>
//             </div>
//             <p className="text-sm text-gray-500 mt-4">Full page loader</p>
//           </div>

//           {/* Spinner Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Spinner Loader
//             </h3>
//             <div className="flex justify-center items-center h-40 space-x-4">
//               <SpinnerLoader size="sm" />
//               <SpinnerLoader size="md" />
//               <SpinnerLoader size="lg" />
//             </div>
//             <p className="text-sm text-gray-500 mt-4">Buttons & inline</p>
//           </div>

//           {/* Dots Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Dots Loader
//             </h3>
//             <div className="flex justify-center items-center h-40">
//               <DotsLoader />
//             </div>
//             <p className="text-sm text-gray-500 mt-4">Simple & elegant</p>
//           </div>

//           {/* Book Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Book Loader
//             </h3>
//             <div className="flex justify-center items-center h-40">
//               <BookLoader />
//             </div>
//             <p className="text-sm text-gray-500 mt-4">Course loading</p>
//           </div>

//           {/* Pulse Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Pulse Loader
//             </h3>
//             <div className="flex justify-center items-center h-40">
//               <PulseLoader />
//             </div>
//             <p className="text-sm text-gray-500 mt-4">Minimal & clean</p>
//           </div>

//           {/* Progress Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 text-center">
//             <h3 className="text-lg font-semibold text-gray-800 mb-4">
//               Progress Loader
//             </h3>
//             <div className="flex justify-center items-center h-40">
//               <ProgressLoader progress={progress} />
//             </div>
//             <p className="text-sm text-gray-500 mt-4">File uploads & tasks</p>
//           </div>
//         </div>

//         {/* Skeleton Loaders */}
//         <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
//           <h3 className="text-lg font-semibold text-gray-800 mb-6 text-center">
//             Skeleton Loaders
//           </h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             <SkeletonLoader type="card" />
//             <div className="bg-gray-50 rounded-lg p-6">
//               <SkeletonLoader type="text" />
//             </div>
//           </div>
//         </div>

//         {/* Usage Instructions */}
//         <div className="mt-12 bg-indigo-900 rounded-xl shadow-lg p-8 text-white">
//           <h3 className="text-2xl font-bold mb-4">Usage in Next.js</h3>
//           <pre className="bg-indigo-950 p-4 rounded-lg overflow-x-auto text-sm">
//             {`import { BrainLoader, SpinnerLoader } from '@/components/loaders';

// // Full page loading
// {isLoading && <BrainLoader />}

// // Button loading
// <button disabled={loading}>
//   {loading ? <SpinnerLoader size="sm" color="white" /> : 'Submit'}
// </button>`}
//           </pre>
//         </div>
//       </div>
//     </div>
//   );
// }



// Typing Animation Loader
interface TypingLoaderProps {
  text?: string;
  speed?: number;
}

export const TypingLoader: React.FC<TypingLoaderProps> = ({ 
  text = 'Loading', 
  speed = 150 
}) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setDisplayText('');
        setCurrentIndex(0);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text, speed]);

  return (
    <div className="flex items-center space-x-2">
      <span className="text-lg font-medium text-indigo-600">{displayText}</span>
      <span className="w-0.5 h-5 bg-indigo-600 animate-pulse"></span>
    </div>
  );
};

// Dots Animation Loader
interface DotsTextLoaderProps {
  text?: string;
}

export const DotsTextLoader: React.FC<DotsTextLoaderProps> = ({ text = 'Loading' }) => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-lg font-medium text-indigo-600">
      {text}<span className="inline-block w-8 text-left">{dots}</span>
    </div>
  );
};

// Wave Text Animation
interface WaveTextLoaderProps {
  text?: string;
}

export const WaveTextLoader: React.FC<WaveTextLoaderProps> = ({ text = 'LOADING' }) => {
  return (
    <div className="flex space-x-1">
      {text.split('').map((char, index) => (
        <span
          key={index}
          className="text-2xl font-bold text-indigo-600 animate-bounce"
          style={{
            animationDelay: `${index * 0.1}s`,
            animationDuration: '1s'
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </div>
  );
};

// Glitch Text Animation
interface GlitchTextLoaderProps {
  text?: string;
}

export const GlitchTextLoader: React.FC<GlitchTextLoaderProps> = ({ text = 'LOADING' }) => {
  return (
    <div className="relative">
      <span className="text-3xl font-bold text-indigo-600 relative inline-block">
        {text}
        <span className="absolute top-0 left-0 text-pink-500 opacity-70 animate-glitch-1">
          {text}
        </span>
        <span className="absolute top-0 left-0 text-blue-500 opacity-70 animate-glitch-2">
          {text}
        </span>
      </span>
      <style jsx>{`
        @keyframes glitch-1 {
          0%, 100% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
        }
        @keyframes glitch-2 {
          0%, 100% { transform: translate(0); }
          20% { transform: translate(2px, -2px); }
          40% { transform: translate(2px, 2px); }
          60% { transform: translate(-2px, -2px); }
          80% { transform: translate(-2px, 2px); }
        }
        .animate-glitch-1 { animation: glitch-1 0.3s infinite; }
        .animate-glitch-2 { animation: glitch-2 0.3s infinite reverse; }
      `}</style>
    </div>
  );
};

// Fade In/Out Text
interface FadeTextLoaderProps {
  messages?: string[];
}

export const FadeTextLoader: React.FC<FadeTextLoaderProps> = ({ 
  messages = ['Loading your content...', 'Almost there...', 'Just a moment...'] 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % messages.length);
        setFade(true);
      }, 500);
    }, 3000);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div 
      className={`text-lg font-medium text-indigo-600 transition-opacity duration-500 ${
        fade ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {messages[currentIndex]}
    </div>
  );
};

// Rotating Messages Loader
interface RotatingTextLoaderProps {
  messages?: string[];
}

export const RotatingTextLoader: React.FC<RotatingTextLoaderProps> = ({ 
  messages = [
    'Preparing your workspace...',
    'Loading resources...',
    'Setting things up...',
    'Almost ready...'
  ] 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="relative h-8 overflow-hidden">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`absolute inset-0 flex items-center justify-center text-lg font-medium text-indigo-600 transition-all duration-500 ${
            index === currentIndex
              ? 'translate-y-0 opacity-100'
              : index < currentIndex
              ? '-translate-y-full opacity-0'
              : 'translate-y-full opacity-0'
          }`}
        >
          {message}
        </div>
      ))}
    </div>
  );
};

// Progress Text with Percentage
interface ProgressTextLoaderProps {
  text?: string;
}

export const ProgressTextLoader: React.FC<ProgressTextLoaderProps> = ({ 
  text = 'Loading' 
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => prev >= 100 ? 0 : prev + 1);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-center">
      <div className="text-2xl font-bold text-indigo-600 mb-2">
        {progress}%
      </div>
      <div className="text-sm text-gray-600">{text}...</div>
    </div>
  );
};

// Shimmer Text Effect
interface ShimmerTextLoaderProps {
  text?: string;
}

export const ShimmerTextLoader: React.FC<ShimmerTextLoaderProps> = ({ 
  text = 'Loading Content' 
}) => {
  return (
    <div className="relative inline-block">
      <div className="text-2xl font-bold text-gray-300">
        {text}
      </div>
      <div className="absolute inset-0 text-2xl font-bold bg-gradient-to-r from-transparent via-indigo-600 to-transparent bg-clip-text text-transparent animate-shimmer">
        {text}
      </div>
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .animate-shimmer {
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
};

// // Demo Showcase
// export default function TextAnimationShowcase() {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
//       <div className="max-w-6xl mx-auto">
//         <div className="text-center mb-12">
//           <h1 className="text-4xl font-bold text-indigo-900 mb-2">
//             Text Animation Loaders
//           </h1>
//           <p className="text-gray-600">
//             Engaging text-based loading animations for Brightmind Academy
//           </p>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//           {/* Typing Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Typing Animation
//             </h3>
//             <TypingLoader text="Loading your course..." speed={100} />
//           </div>

//           {/* Dots Text Loader */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Dots Animation
//             </h3>
//             <DotsTextLoader text="Please wait" />
//           </div>

//           {/* Wave Text */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Wave Animation
//             </h3>
//             <WaveTextLoader text="LOADING" />
//           </div>

//           {/* Glitch Text */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Glitch Effect
//             </h3>
//             <GlitchTextLoader text="LOADING" />
//           </div>

//           {/* Fade Text */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Fade Animation
//             </h3>
//             <FadeTextLoader />
//           </div>

//           {/* Rotating Text */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Rotating Messages
//             </h3>
//             <RotatingTextLoader />
//           </div>

//           {/* Progress Text */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Progress Counter
//             </h3>
//             <ProgressTextLoader text="Uploading" />
//           </div>

//           {/* Shimmer Text */}
//           <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-48">
//             <h3 className="text-sm font-semibold text-gray-500 mb-6 uppercase tracking-wide">
//               Shimmer Effect
//             </h3>
//             <ShimmerTextLoader text="Loading Content" />
//           </div>
//         </div>

//         {/* Usage Examples */}
//         <div className="mt-12 bg-indigo-900 rounded-xl shadow-lg p-8 text-white">
//           <h3 className="text-2xl font-bold mb-4">Usage Examples</h3>
//           <div className="bg-indigo-950 p-4 rounded-lg overflow-x-auto">
//             <pre className="text-sm">
// {`import { 
//   TypingLoader, 
//   DotsTextLoader, 
//   RotatingTextLoader 
// } from '@/components/TextLoaders';

// // Simple typing effect
// <TypingLoader text="Loading your data..." speed={100} />

// // Dots animation
// <DotsTextLoader text="Processing" />

// // Rotating messages
// <RotatingTextLoader 
//   messages={[
//     'Fetching courses...',
//     'Loading progress...',
//     'Almost done...'
//   ]} 
// />

// // Wave effect
// <WaveTextLoader text="BRIGHTMIND" />

// // Progress with percentage
// <ProgressTextLoader text="Uploading file" />`}
//             </pre>
//           </div>
//         </div>

//         {/* Tips */}
//         <div className="mt-8 bg-blue-100 border-l-4 border-blue-600 p-6 rounded-r-lg">
//           <h4 className="font-bold text-blue-900 mb-2">💡 Pro Tips:</h4>
//           <ul className="text-blue-800 space-y-1 text-sm">
//             <li>• Use <strong>TypingLoader</strong> for authentication screens</li>
//             <li>• Use <strong>DotsTextLoader</strong> for API calls</li>
//             <li>• Use <strong>RotatingTextLoader</strong> for longer loading times</li>
//             <li>• Use <strong>ProgressTextLoader</strong> for file uploads</li>
//             <li>• Use <strong>WaveTextLoader</strong> for splash screens</li>
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// }

export default function Loader() {
  return <LoaderCircle />;
}

