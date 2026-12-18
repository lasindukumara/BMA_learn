import { MetadataRoute } from "next";

// Use an explicit site URL when available. FALLBACK to public domain.
const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_SITE ||
  "https://brightmindsacademy.edu.lk";

async function fetchJson(path: string) {
  try {
    const url = (process.env.NEXT_PUBLIC_SERVER_URL || "") + path;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch (e) {
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [];

  // Static pages
  const staticPaths = [
    "/",
    "/_not-found",
    "/about",
    "/accessibility",
    // "/Admin/Categories",
    // "/Admin/Courses",
    // "/Admin/Courses-analytics",
    // "/Admin/Dashboard",
    // "/Admin/Dashboard/Create.Course",
    // "/Admin/F&Q",
    // "/Admin/Hero",
    // "/Admin/invoices",
    // "/Admin/location",
    // "/Admin/Orders-analytics",
    // "/Admin/reports",
    // "/Admin/settings",
    // "/Admin/team",
    // "/Admin/Users",
    // "/Admin/Users-analytics",
    "/blog",
    "/blog/CreateBlog",
    "/careers",
    "/community",
    "/cookie-policy",
    "/Courses",
    "/enterprise",
    "/faq",
    "/help",
    "/library",
    "/partnerships",
    "/policy",
    "/press",
    "/privacy-policy",
    "/profile",
    "/refunds",
    "/sitemap.xml",
    "/support",
    "/teach",
    "/team",
    "/technical-support",
  ];
 
  for (const p of staticPaths) {
    routes.push({ url: SITE + p, changeFrequency: "weekly", priority: 0.8 });
  }


 // "/blog/[id]",
  // "/course-access/[id]",
  // "/course/[id]",
  // "/library/[id]",
  // "/library/[id]/read",
  // "/team/[id]",
  // "/Admin/Dashboard/edit-course/[id]", //dynamic


  // Fetch blogs
  const blogs = await fetchJson("get-blogs");
  if (blogs && Array.isArray(blogs.blogs)) {
    for (const b of blogs.blogs) {
      if (b && b._id) {
        routes.push({
          url: SITE + `/blog/${b._id}`,
          changeFrequency: "monthly",
          priority: 0.7,
          lastModified: b.updatedAt || b.createdAt,
        });
      }
    }
  }

  // Fetch courses
  const courses = await fetchJson("get-courses");
  if (courses && Array.isArray(courses.courses)) {
    for (const c of courses.courses) {
      if (c && c._id) {
        routes.push({
          url: SITE + `/course/${c._id}`,
          changeFrequency: "monthly",
          priority: 0.7,
          lastModified: c.updatedAt || c.createdAt,
        });
        // course access route
        routes.push({
          url: SITE + `/course-access/${c._id}`,
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    }
  }

  // Team pages - some are static in this project, add team member paths if present
  try {
    // If there's an API for users/team it would be here; fallback to static team list route
    routes.push({
      url: SITE + `/team`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  } catch (e) {
    // ignore
  }

  return routes;
}
