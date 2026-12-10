export const aboutGameData = {
  nodes: [
    {
      id: "education",
      title: "Education",
      icon: "⌂",
      summary: "I'm studying Information Technology at ADA University, where I started my bachelor's degree in 2026.",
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
      summary: "Python is one of the programming languages I'm currently working with. I'm also learning HTML and CSS and have experience using Microsoft Excel.",
      details: [
        { label: "Technical", value: "Python (Intermediate), HTML/CSS (Beginner), Microsoft Excel" },
        { label: "Strengths", value: "Problem-solving, teamwork" }
      ]
    },
    {
      id: "languages",
      title: "Languages",
      icon: "Aa",
      summary: "My native language is Azerbaijani, and I also speak English at an intermediate level.",
      details: [
        { label: "Azerbaijani", value: "Native" },
        { label: "English", value: "Intermediate" }
      ]
    },
    {
      id: "interests",
      title: "Interests & Fun Facts",
      icon: "✳",
      summary: "I enjoy learning about technology, especially programming and AI. Outside university, I like football and watching movies.",
      details: [
        { label: "Tech", value: "Programming, artificial intelligence, web development, and new technologies" },
        { label: "Off-screen", value: "Football and watching movies" }
      ]
    },
    {
      id: "projects",
      title: "Project Center",
      icon: "◇",
      summary: "During my SITE 1101 course, I worked on logic gates, artificial intelligence, and robotics projects with my teammates. These projects gave me practical experience with the topics we studied.",
      details: [
        { label: "Explore", value: "Open the Projects page to read about my three projects." }
      ],
      href: "projects.html",
      linkLabel: "Visit Projects"
    }
  ],
  secretLocation: {
    id: "secret-room",
    title: "Secret Room",
    icon: "✦",
    summary: "You found my secret room! I added this hidden location to make exploring my portfolio a little more interesting. Thanks for taking the time to look around.",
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
