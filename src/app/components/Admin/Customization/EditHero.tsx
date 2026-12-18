// import { styles } from "@/app/styles/style";
// import {
//   useEditLayoutMutation,
//   useGetHeroDataQuery,
// } from "@/redux/features/layout/layout";
// import React, { FC, useEffect, useState } from "react";
// import toast from "react-hot-toast";
// import { AiOutlineCamera } from "react-icons/ai";

// const EditHero: FC = () => {
//   const [image, setImage] = useState("");
//   const [title, setTitle] = useState("");
//   const [subTitle, setSubTitle] = useState("");
//   const { data, refetch } = useGetHeroDataQuery("Banner", {
//     refetchOnMountOrArgChange: true,
//   });
//   const [editLayout, { isLoading, isSuccess, error }] = useEditLayoutMutation();
//   useEffect(() => {
//     if (data) {
//       setTitle(data?.layout?.banner?.title);
//       setSubTitle(data?.layout?.banner?.subTitle);
//       setImage(data?.layout?.banner?.image?.url);
//     }
//     if (isSuccess) {
//       refetch();
//       toast.success("Hero updated successfully!");
//     }
//     if (error) {
//       if ("data" in error) {
//         const errorData = error as any;
//         toast.error(errorData?.data?.message);
//       }
//     }
//   }, [data]);
//   const handleUpdate = (e: any) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onload = (e: any) => {
//         if (reader.readyState == 2) {
//           setImage(e.target.result as string);
//         }
//       };
//       reader.readAsDataURL(file);
//     }
//   };
//   const handleEdit = async () => {
//     await editLayout({
//       type: "Banner",
//       image,
//       title,
//       subTitle,
//     });
//   };

//   return (
//     // <div className="p-4 space-y-4">
//     //   <h2 className="text-xl font-semibold">Edit Hero Section</h2>

//     //   <input
//     //     type="text"
//     //     placeholder="Title"
//     //     value={title}
//     //     onChange={(e) => setTitle(e.target.value)}
//     //     className="w-full p-2 border rounded"
//     //   />

//     //   <input
//     //     type="text"
//     //     placeholder="Subtitle"
//     //     value={subTitle}
//     //     onChange={(e) => setSubTitle(e.target.value)}
//     //     className="w-full p-2 border rounded"
//     //   />

//     //   <input
//     //     type="text"
//     //     placeholder="Image URL"
//     //     value={image}
//     //     onChange={(e) => setImage(e.target.value)}
//     //     className="w-full p-2 border rounded"
//     //   />

//     //   <div className="mt-6">
//     //     <h3 className="text-lg font-medium">Preview</h3>
//     //     <div className="border p-4 rounded">
//     //       <img
//     //         src={image}
//     //         alt="Hero"
//     //         className="w-full h-48 object-cover mb-4"
//     //       />
//     //       <h1 className="text-2xl font-bold">{title}</h1>
//     //       <p className="text-gray-600">{subTitle}</p>
//     //     </div>
//     //   </div>
//     // </div>

//     <div className="w-full 1000px:flex items-center">
//       <div className="absolute top-[100px] 1000px:top-[unset] 1500px:h-[700px] 1500px:w-[700px] 1100px:h-[500px] 1100px:w-[500px]">
//         <div className="1000px:w-[40%] flex 1000px:min-h-screen items-center justify-end pt-[70px] 1000px:pt-[0] z-10">
//           <div className="relative flex items-center justify-end">
//             <img
//               src={image}
//               alt="Banner Preview"
//               className="object-contain 1100px:max-w-[90%] w-[30%] 1500px:max-w-[85%] h-auto z-[10]"
//             />
//             <label
//               htmlFor="banner"
//               className="absolute bottom-0 right-0 z-20 text-black dark:text-white text-[18px] cursor-pointer"
//             >
//               <AiOutlineCamera className="text-[24px]" />
//             </label>
//           </div>
//         </div>
//       </div>

//       <input
//         type="file"
//         id="banner"
//         accept="image/*"
//         onChange={handleUpdate}
//         className="hidden"
//       />

//       <div className="w-full max-w-[60%] flex flex-col items-center mt-[150px] text-center 1000px:mt-0 1000px:text-left">
//         <textarea
//           className="resize-none text-[#000000c7] text-[30px] px-3 w-full 1000px:text-[60px] 1500px:text-[70px] font-semibold dark:text-white"
//           placeholder="Improve Your Online Learning Experience Better Instantly"
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//           rows={4}
//         />

//         <textarea
//           value={subTitle}
//           onChange={(e) => setSubTitle(e.target.value)}
//           placeholder="We have 40k+ Online courses & 500K+ Online registered student. Find your desired Courses from them."
//           className="mt-6 text-[#000000ac] font-Josefin font-semibold text-[18px] bg-transparent dark:text-[#edfff4] 1500px:w-[55%] 1100px:w-[74%]"
//         />

//         <div
//           className={`mt-8 ${
//             styles.button
//           } w-[100px] h-[40px] min-h-[40px] rounded absolute bottom-12 right-12 ${
//             data?.layout?.banner?.title !== title ||
//             data?.layout?.banner?.subTitle !== subTitle ||
//             data?.layout?.banner?.image?.url !== image
//               ? "cursor-pointer bg-[#42d383]"
//               : "cursor-not-allowed bg-[#cccccc34]"
//           } text-black dark:text-white`}
//           onClick={
//             data?.layout?.banner?.title !== title ||
//             data?.layout?.banner?.subTitle !== subTitle ||
//             data?.layout?.banner?.image?.url !== image
//               ? handleEdit
//               : () => null
//           }
//         >
//           Save
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditHero;
import { styles } from "@/app/styles/style";
import {
  useEditLayoutMutation,
  useGetHeroDataQuery,
} from "@/redux/features/layout/layout";
import React, { FC, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AiOutlineCamera } from "react-icons/ai";

const EditHero: FC = () => {
  const [image, setImage] = useState("");
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const { data, refetch } = useGetHeroDataQuery("Banner", {
    refetchOnMountOrArgChange: true,
  });
  const [editLayout, { isLoading, isSuccess, error }] = useEditLayoutMutation();

  // Track if content has changed
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (data) {
      setTitle(data?.layout?.banner?.title);
      setSubTitle(data?.layout?.banner?.subTitle);
      setImage(data?.layout?.banner?.image?.url);
    }
  }, [data]);

  useEffect(() => {
    if (isSuccess) {
      refetch();
      toast.success("Hero updated successfully!");
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        toast.error(errorData?.data?.message);
      }
    }
  }, [isSuccess, error, refetch]);

  // Check if there are changes
  useEffect(() => {
    if (data) {
      const titleChanged = data?.layout?.banner?.title !== title;
      const subTitleChanged = data?.layout?.banner?.subTitle !== subTitle;
      const imageChanged = data?.layout?.banner?.image?.url !== image;
      
      setHasChanges(titleChanged || subTitleChanged || imageChanged);
    }
  }, [data, title, subTitle, image]);

  const handleUpdate = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        if (reader.readyState === 2) {
          setImage(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!hasChanges) return;
    
    await editLayout({
      type: "Banner",
      image,
      title,
      subTitle,
    });
  };

  return (
    <div className="w-full 1000px:flex items-center relative min-h-screen">
      <div className="w-full 1000px:w-[40%] flex items-center justify-center 1000px:justify-end pt-[70px] 1000px:pt-[0]">
        <div className="relative flex items-center justify-center 1000px:justify-end">
          <img
            src={image}
            alt="Banner Preview"
            className="object-contain max-w-[300px] 1100px:max-w-[400px] 1500px:max-w-[600px] h-auto z-[10]"
          />
          <label
            htmlFor="banner"
            className="absolute bottom-4 right-4 z-20 bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <AiOutlineCamera className="text-[24px] text-black dark:text-white" />
          </label>
        </div>
      </div>

      <input
        type="file"
        id="banner"
        accept="image/*"
        onChange={handleUpdate}
        className="hidden"
      />

      <div className="w-full 1000px:w-[60%] flex flex-col items-center 1000px:items-start px-4 1000px:px-8 py-8">
        <textarea
          className="resize-none text-[#000000c7] text-[30px] 1000px:text-[50px] 1500px:text-[70px] font-semibold dark:text-white bg-transparent outline-none w-full"
          placeholder="Improve Your Online Learning Experience Better Instantly"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          rows={3}
        />

        <textarea
          value={subTitle}
          onChange={(e) => setSubTitle(e.target.value)}
          placeholder="We have 40k+ Online courses & 500K+ Online registered student. Find your desired Courses from them."
          className="mt-6 text-[#000000ac] font-Josefin text-[16px] 1000px:text-[18px] bg-transparent dark:text-[#edfff4] outline-none w-full 1000px:w-[80%] 1500px:w-[70%]"
          rows={3}
        />

        <button
          className={`mt-8 ${styles.button} px-8 py-3 min-h-[40px] rounded ${
            hasChanges
              ? "cursor-pointer bg-[#42d383] hover:bg-[#37bd73]"
              : "cursor-not-allowed bg-[#cccccc34] opacity-50"
          } text-black dark:text-white transition-colors disabled:cursor-not-allowed`}
          onClick={handleEdit}
          disabled={!hasChanges || isLoading}
        >
          {isLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default EditHero;