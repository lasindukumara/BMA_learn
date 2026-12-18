import React, { FC } from "react";

interface HeadProps {
  title: string;
  description: string;
  keywords: string;
  author?: string;
  URL?: string;
  image?: string;
}

const Heading: FC<HeadProps> = ({
  title,
  description,
  keywords,
  author,
  URL,
  image,
}) => {
  return (
    <>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      <meta name="robots" content="index, follow" />
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="article" />
      <meta property="og:url" content={URL || "https://yourdomain.com"} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {image && <meta property="og:image" content={image} />}

      {/* Twitter */}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      <meta name="twitter:url" content={URL || "https://yourdomain.com"} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}

      <link rel="icon" href="/favicon.ico" type="image/x-icon" />
      {URL && <link rel="canonical" href={URL} />}
    </>
  );
};
export default Heading;
