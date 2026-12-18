import React from "react";

type ImageBlockData = {
  type: "image";
  src: string;
  alt?: string;
  attribution: {
    photographer: string;
    owner: string;
  };
};

type TextBlockData = {
  type: "h1" | "h2" | "h3" | "paragraph";
  text: string;
};

type ContentBlock = {
  type: "content" | "image";
  blocks: Array<TextBlockData | ImageBlockData>;
};

type BlogBodyBlock = ContentBlock;

interface BlogContentRendererProps {
  content: string | BlogBodyBlock[];
}

const BlogContentRenderer: React.FC<BlogContentRendererProps> = ({
  content,
}) => {
  // Parse the JSON content if it's a string
  let parsedContent: BlogBodyBlock[] | null = null;

  try {
    if (typeof content === "string") {
      parsedContent = JSON.parse(content);
    } else if (Array.isArray(content)) {
      parsedContent = content;
    }
  } catch (error) {
    // If JSON parsing fails, fall back to rendering as plain text
    console.error("Failed to parse blog content as JSON:", error);
    return (
      <div className="prose prose-lg dark:prose-invert max-w-none">
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {typeof content === "string" ? content : "Invalid content format"}
        </p>
      </div>
    );
  }

  // If not an array, return nothing
  if (!parsedContent || !Array.isArray(parsedContent)) {
    return (
      <div className="prose prose-lg dark:prose-invert max-w-none">
        <p className="text-gray-500 dark:text-gray-400 italic">
          No content available
        </p>
      </div>
    );
  }

  return (
    <div className="prose prose-lg dark:prose-invert max-w-none">
      {parsedContent.map((block, blockIndex) => {
        // Render image blocks
        if (block.type === "image" && block.blocks.length > 0) {
          const imageBlock = block.blocks[0] as ImageBlockData;
          // Skip invalid image blocks (without src)
          if (!imageBlock || !imageBlock.src) {
            return null;
          }
          
          return (
            <figure key={blockIndex} className="my-8">
              <img
                src={imageBlock.src}
                alt={imageBlock.alt || "Blog image"}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400'><rect width='100%' height='100%' fill='%23F3F4F6'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%239CA3AF' font-family='Arial' font-size='20'>Image unavailable</text></svg>";
                }}
                className="w-full h-auto rounded-lg shadow-md"
              />
              {imageBlock.alt && (
                <figcaption className="mt-2 text-sm text-center italic text-gray-600 dark:text-gray-400">
                  {imageBlock.alt}
                </figcaption>
              )}
              {(imageBlock.attribution?.photographer || imageBlock.attribution?.owner) && (
                <p className="mt-1 text-xs text-center text-gray-500 dark:text-gray-500">
                  Photo by {imageBlock.attribution.photographer}
                  {imageBlock.attribution.owner &&
                    ` | ${imageBlock.attribution.owner}`}
                </p>
              )}
            </figure>
          );
        }

        // Render content blocks
        if (block.type === "content") {
          return (
            <React.Fragment key={blockIndex}>
              {block.blocks.map((contentItem, contentIndex) => {
                const textBlock = contentItem as TextBlockData;
                switch (textBlock.type) {
                  case "h1":
                    return (
                      <h1
                        key={`${blockIndex}-${contentIndex}`}
                        className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-8 mb-4"
                      >
                        {textBlock.text}
                      </h1>
                    );
                  case "h2":
                    return (
                      <h2
                        key={`${blockIndex}-${contentIndex}`}
                        className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4"
                      >
                        {textBlock.text}
                      </h2>
                    );
                  case "h3":
                    return (
                      <h3
                        key={`${blockIndex}-${contentIndex}`}
                        className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-6 mb-3"
                      >
                        {textBlock.text}
                      </h3>
                    );
                  case "paragraph":
                    return (
                      <p
                        key={`${blockIndex}-${contentIndex}`}
                        className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4 text-base sm:text-lg"
                      >
                        {textBlock.text}
                      </p>
                    );
                  default:
                    return null;
                }
              })}
            </React.Fragment>
          );
        }

        return null;
      })}
    </div>
  );
};

export default BlogContentRenderer;
