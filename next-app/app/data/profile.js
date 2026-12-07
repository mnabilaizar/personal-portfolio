export const profile = {
  name: "Muhammad Nabil Aizar Ramadhan",
  nickname: "Izar",
  monogram: "NA",
  portfolioYear: 2026,
  introduction: "My interests are data analysis and web development. On campus, I help coordinate staff at Inkubator IT and support fundraising at HMIF ITB.",
  about: [
    "For a university assignment, I used BPMN to map a café’s ordering and stock-tracking processes. I also configured QR-code ordering and a point-of-sale system in Odoo. To build my data analysis skills, I completed the IBM Data Analyst Professional Certificate and Google’s Foundations of Data Science course.",
    "For WISOKTO, I coordinated communication between graduating students and the organizing committee. I’ve also helped contact prospective sponsors for ARKAVIDIA 11.0.",
  ],
  education: [
    {
      institution: "Institut Teknologi Bandung",
      program: "Information Systems and Technology",
      from: "2025",
      to: "2029",
      estimatedGraduation: true,
      gpa: "3.64 / 4.00",
    },
    {
      institution: "SMA Negeri 1 Surakarta",
      from: "2022",
      to: "2025",
    },
  ],
  skills: [
    {
      label: "Programming and databases",
      description: "I use Python, C, and Java for programming exercises and SQL to query databases.",
      tools: [
        { name: "Python", icon: "python" },
        { name: "SQL", icon: "sql" },
        { name: "C", icon: "c" },
        { name: "Java", icon: "java" },
      ],
    },
    {
      label: "Web development",
      description: "This portfolio uses React and Next.js. Its source code is on GitHub.",
      tools: [
        { name: "HTML", icon: "html" },
        { name: "CSS", icon: "css" },
        { name: "JavaScript", icon: "javascript" },
        { name: "React", icon: "react" },
        { name: "Next.js", icon: "nextjs" },
        { name: "GitHub", icon: "github" },
      ],
    },
    {
      label: "Data analysis and ERP",
      description: "I use Excel, Jupyter Notebooks, and Tableau to work with data. I configured Odoo ERP for a university assignment.",
      tools: [
        { name: "Microsoft Excel", icon: "excel" },
        { name: "Jupyter Notebooks", icon: "jupyter" },
        { name: "Tableau", icon: "tableau" },
        { name: "Odoo ERP", icon: "odoo", iconWidth: 54 },
      ],
    },
  ],
  languages: {
    Indonesian: "native",
    English: "fluent",
  },
  experience: [
    {
      organization: "Inkubator IT",
      division: "Human Resources & Development",
      roles: [
        {
          title: "HR & Development Officer",
          start: "2026-11",
          highlights: [
            "Help run day-to-day HR activities and coordinate staff for internal events.",
          ],
        },
        {
          title: "Associate",
          start: "2026-09",
          end: "2026-10",
          highlights: [
            "Assessed associates.",
            "Contacted staff to collect information and update the internal database.",
          ],
        },
      ],
    },
    {
      organization: "ARKAVIDIA 11.0",
      roles: [
        {
          title: "Sponsorship Staff",
          start: "2026-10",
          highlights: [
            "Help contact prospective sponsors and communicate with event partners.",
          ],
        },
      ],
    },
    {
      organization: "HMIF ITB",
      division: "Himpunan Mahasiswa Informatika ITB",
      description: "ITB’s student association for Informatics and Information Systems and Technology.",
      roles: [
        {
          title: "Capital Catalyst Intern",
          start: "2026-09",
          highlights: [
            "Support fundraising and business initiatives for the association.",
          ],
        },
        {
          title: "Liaison Officer WISOKTO",
          start: "2026-10",
          end: "2026-11",
          highlights: [
            "Coordinated communication between graduating students and the organizing committee before and during the event.",
          ],
        },
      ],
    },
    {
      organization: "GDGoC ITB",
      roles: [
        {
          title: "Product Management Explorer",
          type: "Training",
          start: "2026-06",
          highlights: [
            "Study the product development cycle, ways to validate market demand, and product management frameworks.",
          ],
        },
      ],
    },
    {
      organization: "EXPO TOGA",
      roles: [
        {
          title: "Sponsorship & Fundraising Staff",
          start: "2025-11",
          end: "2026-01",
          highlights: [
            "Worked with external partners and negotiated sponsorship support for EXPO TOGA.",
          ],
        },
      ],
    },
  ],
  contacts: [
    {
      label: "GitHub",
      icon: "/technology/github.svg",
      url: "https://github.com/mnabilaizar",
    },
    {
      label: "LinkedIn",
      icon: "/social/linkedin.svg",
      url: "https://www.linkedin.com/in/muhammad-nabil-aizar-ramadhan-3210b638b/",
    },
    {
      label: "Instagram",
      icon: "/social/instagram.svg",
      url: "https://www.instagram.com/mnabilaizar/",
    },
  ],
  interests: {
    musicArtists: ["Oasis", "The Beatles", "Deep Purple", "Led Zeppelin", "Daniel Caesar", "Rex Orange County", "Queen"],
  },
};
