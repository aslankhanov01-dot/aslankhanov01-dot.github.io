export const aboutGameData = {
  nodes: [
    {
      id: "education",
      title: "Education",
      icon: "⌂",
      summary: "The path I'm taking through information technology.",
      details: [
        { label: "Institution", value: "ADA University" },
        { label: "Program", value: "Bachelor's degree in Information Technology" },
        { label: "Timeline", value: "2026–present" }
      ]
    },
    {
      id: "skills",
      title: "Skills",
      icon: "⌘",
      summary: "Tools and strengths I'm developing along the way.",
      details: [
        { label: "Technical", value: "Python (Intermediate), HTML/CSS (Beginner), Microsoft Excel" },
        { label: "Strengths", value: "Problem-solving, teamwork" }
      ]
    },
    {
      id: "languages",
      title: "Languages",
      icon: "Aa",
      summary: "A few of the languages I use to connect with people.",
      details: [
        { label: "Azerbaijani", value: "Native" },
        { label: "English", value: "Intermediate" }
      ]
    },
    {
      id: "interests",
      title: "Interests & Fun Facts",
      icon: "✳",
      summary: "What I like exploring when I'm not in class.",
      details: [
        { label: "Tech", value: "Programming, artificial intelligence, web development, and new technologies" },
        { label: "Off-screen", value: "Football and watching movies" }
      ]
    }
  ],
  skills: [
    { name: "Python", level: "Intermediate", branch: "Build" },
    { name: "HTML / CSS", level: "Beginner", branch: "Build" },
    { name: "Microsoft Excel", level: "Tool", branch: "Tools" },
    { name: "Problem-solving", level: "Strength", branch: "Mindset" },
    { name: "Teamwork", level: "Strength", branch: "Mindset" }
  ],
  achievements: [
    { id: "explorer", title: "Explorer", description: "Open your first quest.", icon: "✧", minNodes: 1 },
    { id: "curious-mind", title: "Curious Mind", description: "Explore two checkpoints.", icon: "◎", minNodes: 2 },
    { id: "skill-seeker", title: "Skill Seeker", description: "Find three checkpoints.", icon: "✳", minNodes: 3 },
    { id: "completionist", title: "Completionist", description: "Clear every quest on the map.", icon: "♛", minNodes: 4 }
  ]
};
