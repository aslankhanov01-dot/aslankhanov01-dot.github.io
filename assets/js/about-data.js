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
    },
    {
      id: "projects",
      title: "Project Center",
      icon: "◇",
      summary: "A gateway to my project archive.",
      details: [
        { label: "Explore", value: "Visit the Projects page to browse my featured work." }
      ],
      href: "projects.html",
      linkLabel: "Visit Projects"
    }
  ],
  secretLocation: {
    id: "secret-room",
    title: "Secret Room",
    icon: "✦",
    summary: "A little reward for taking the scenic route.",
    details: [
      { label: "Discovery", value: "You found the hidden room. Curiosity is its own reward." }
    ]
  },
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
    { id: "completionist", title: "Completionist", description: "Discover every main location.", icon: "♛", minNodes: 5 },
    { id: "hidden-observer", title: "Hidden Observer", description: "Find the secret room.", icon: "✦", hidden: true }
  ]
};
