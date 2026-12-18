import * as QuizUI from "@/app/quiz/QuizTypes"; 

export interface Video {
  id: string;
  title: string;
  youtubeId: string;
  duration: string;
}

export interface Subject {
  name: string;
  slug: string;
  instructor: string;
  description: string;
  videos: Video[];
}

export interface Semester {
  id: string;
  title: string;
  subjects: Subject[];
}

export const curriculumData: Semester[] = [
  { id: "sem-1", title: "Semester I", subjects: [] },
  { id: "sem-2", title: "Semester II", subjects: [] },
  {
    id: "sem-3",
    title: "Semester III",
    subjects: [],
  },
  {
    id: "sem-4",
    title: "Semester IV",
    subjects: [
      {
        name: "Advanced Economics Theory",
        slug: "advanced-economics-theory",
        instructor: "Dr. A. Perera",
        description:
          "Comprehensive lecture series covering macro and micro economic theories.",
        videos: [
          {
            id: "1",
            title: "1. Introduction to Economics",
            youtubeId: "Dwdey68VeSM",
            duration: "45:20",
          },
          {
            id: "2",
            title: "2. Supply, Demand, and Market Equilibrium",
            youtubeId: "czsb3xFHm_c",
            duration: "52:10",
          },
          {
            id: "3",
            title: "3. Elasticity and its Application",
            youtubeId: "lZrW5cGl1fU",
            duration: "48:05",
          },
        ],
      },
      {
        name: "Advanced Statistics",
        slug: "advanced-statistics",
        instructor: "Prof. S. Silva",
        description: "In-depth statistical methods for business applications.",
        videos: [], // Add videos here later
      },
      {
        name: "Auditing and Taxation",
        slug: "auditing-and-taxation",
        instructor: "TBA",
        description: "",
        videos: [],
      },
      {
        name: "International Trade Theory and Practice",
        slug: "international-trade",
        instructor: "TBA",
        description: "",
        videos: [],
      },
      {
        name: "Management Information Systems",
        slug: "management-information-systems",
        instructor: "TBA",
        description: "",
        videos: [],
      },
      {
        name: "Quantitative Techniques for Decisions",
        slug: "quantitative-techniques",
        instructor: "TBA",
        description: "",
        videos: [],
      },
    ],
  },
  { id: "sem-5", title: "Semester V", subjects: [] },
  { id: "sem-6", title: "Semester VI", subjects: [] },
  { id: "sem-7", title: "Semester VII", subjects: [] },
  { id: "sem-8", title: "Semester VIII", subjects: [] },
];

interface Option {
  id: string;
  text: string;
}
interface Question {
  id: string;
  text: string;
  options: Option[];
  points: number;
}
interface QuizData {
  id: string;
  title: string;
  timeLimitMinutes: number;
  questions: Question[];
}

export const MOCK_QUIZ_DATA: QuizUI.QuizData = {
  id: "quiz-enterprise-999",
  title: "Enterprise Architecture & Platform Systems Engineering Mastery",
  timeLimitMinutes: 30,
  questions: [
    {
      id: "q1",
      type: "single-choice",
            text: "Identify the logic error in this sequence.",

      points: 19,
      contentNodes: [
        {
          type: "text",
          value: "Review the initial database schema execution structure:",
        },
        {
          type: "image",
          value: "https://media.geeksforgeeks.org/wp-content/uploads/20230727184028/Line-Graph-05-min.png",
          alt: "Initial Schema Setup",
        },
        {
          type: "text",
          value:
            "Now observe the structural response breakdown below after load injection parameters are adjusted:",
        },
        {
          type: "image",
          value: "https://media.geeksforgeeks.org/wp-content/uploads/20230727184028/Line-Graph-05-min.png",
          alt: "Response graph metrics breakdown",
        },
      ],
      options: [
        {id: "a",text: "Deadlock anomaly under node thread scale layers",image: "https://media.geeksforgeeks.org/wp-content/uploads/20230727184028/Line-Graph-05-min.png",},
        { id: "b", text: "Out of memory execution overflow pool drop status" },
        {id: "c",text: "Deadlock anomaly under node thread scale layers",image: "https://media.geeksforgeeks.org/wp-content/uploads/20230727184028/Line-Graph-05-min.png"},
        { id: "d", text: "Out of memory execution overflow pool drop status" },
      ],
    },
    {
      id: "q2",
      type: "multi-choice",
      text: "Select ALL architectural features that apply to HTTP/2 protocols:",
      points: 20,
            contentNodes: [
        {
          type: "text",
          value: "Review the initial database schema execution structure:",
        },
        {
          type: "image",
          value: "https://media.geeksforgeeks.org/wp-content/uploads/20230727184028/Line-Graph-05-min.png",
          alt: "Initial Schema Setup",
        },
        {
          type: "text",
          value:
            "Now observe the structural response breakdown below after load injection parameters are adjusted:",
        },
        {
          type: "image",
          value: "https://media.geeksforgeeks.org/wp-content/uploads/20230727184028/Line-Graph-05-min.png",
          alt: "Response graph metrics breakdown",
        },
      ],
      options: [
        { id: "a", text: "Header compression via HPACK framework" },
        { id: "b", text: "Stark requirement for clear-text raw sockets" },
        { id: "c", text: "Multiplexing streams over a single TCP pipeline" },
        { id: "d", text: "Server Push payloads optimization structures" },
      ],
    },
    {
      id: "q3",
      type: "fill-blank",
      text: "The process of optimizing data compilation speed by saving operational outputs to an accessible hardware memory segment is commonly known as ____________.",
      points: 15,
    },
    {
      id: "q4",
      type: "matching",
      text: "Match the target technologies accurately to their respective operational domain structures:",
      points: 25,
      options: [
        { id: "m1", text: "Frontend User Interfaces" },
        { id: "m2", text: "NoSQL Document Database Engine" },
        { id: "m3", text: "Structured Styling Sheets Engine" },
        { id: "m4", text: "Server Routing Frame Environment" },
      ],
      matchingPairs: [
        { id: "p1", sourceText: "TailwindCSS", targetMatchId: "m3" },
        { id: "p2", sourceText: "MongoDB", targetMatchId: "m2" },
        { id: "p3", sourceText: "Next.js App", targetMatchId: "m1" },
      ],
    },
    {
      id: "q5",
      type: "code-block",
      text: 'Write a JavaScript arrow function named "double" that takes a parameter "x" and returns its value multiplied by two.',
      points: 20,
    },
    {
      id: "q6",
      type: "cloze-text",
      text: "Populate the sentence parameters below with the appropriate web engineering concepts:",
      points: 20,
      clozeTemplate:
        "Next.js uses [blank1] routing to map folders automatically to API endpoints, while utilizing [blank2] rendering to compile HTML strings during active user requests.",
      clozeBlanksCount: 2,
    },
    {
      id: "q7",
      type: "sequencing",
      text: "Sort the following network execution events in their correct chronological sequence (From First occurrence to Last):",
      points: 20,
      options: [
        { id: "s1", text: "Browser performs a local DNS cache lookup query" },
        { id: "s2", text: "Three-way TCP handshake connection initialized" },
        {
          id: "s3",
          text: "Server processes payload logic and outputs HTTP stream response",
        },
        { id: "s4", text: "TLS Cryptographic security key exchange completed" },
      ],
    },
    {
      id: "q8",
      type: "boolean-matrix",
      text: "Evaluate whether the following software engine behaviors are structurally valid or invalid:",
      points: 20,
      matrixRows: [
        {
          id: "r1",
          text: "Relational databases enforce strict ACID properties by default transactional models.",
        },
        {
          id: "r2",
          text: "DNS queries operate primarily over high-overhead stateful TCP protocol handshakes.",
        },
      ],
    },
    {
      id: "q9",
      type: "hotspot-grid",
      text: "Identify the spatial diagram segment zone that matches the microservices message broker queue configuration routing point:",
      points: 15,
    },
    {
      id: "q10",
      type: "essay-long",
      text: "Outline your architectural methodology for mitigating horizontal scaling bottleneck thresholds inside cloud-deployed database clusters:",
      points: 30,
    },
  ],
};
