import contactData from "./contact.json";
import { tunnelSolution } from "./tunnel-automation";
export const contact = contactData;
export const siteUrl = "https://www.exelciusautomation.com";
export const heroVideo = {
  path: "/videos/exelcius-industrial-hero.mp4",
  enabled: false,
};
export const phone = contact.phone_primary.replace(/[^+\d]/g, "");
export const whatsapp = `https://wa.me/${contact.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Exelcius Automation, I would like to discuss an engineering project.")}`;
export type Solution = {
  title: string;
  short: string;
  href: string;
  image: string;
  cardImage?: string;
  cardImageAlt?: string;
  cardImagePosition?: string;
  description: string;
  capabilities: string[];
  groups: string[];
};
export const solutions: Solution[] = [
  {
    title: "Industrial Automation",
    short: "Intelligence at every level.",
    href: "/industrial-automation-service-providers",
    image: "/new-images/industrial-automation.webp",
    description:
      "PLC, HMI, SCADA and drive systems. Connected to your process, engineered for control.",
    capabilities: [
      "PLC, HMI, SCADA & DCS",
      "Siemens & Allen-Bradley integration",
      "FactoryTalk View SE, ME & Optix",
      "VFD systems & industrial networks",
      "Programming, commissioning & support",
    ],
    groups: ["industrial-automation"],
  },
  {
    title: "Electrical Engineering",
    short: "Power you can depend on.",
    href: "/pcc-and-mcc-panel",
    image: "/new-images/electrical-engineering.webp",
    description:
      "From HT/LT panels to intelligent power distribution, built around your installation.",
    capabilities: [
      "HT/LT, PCC, MCC & APFC panels",
      "AC/DC VFD panels, servo drives & motors",
      "DG synchronization & load management",
      "Power distribution & energy metering",
      "Cable installation, trays & conduits",
    ],
    groups: ["electrical-solutions"],
  },
  {
    title: "Highway Solutions",
    short: "Infrastructure, working together.",
    href: "/highway-electrical-automation-service-providers",
    image: "/new-images/Highway%20Solutions.webp",
    cardImage: "/images/home page/1.webp",
    cardImageAlt:
      "Highway approaching a tunnel with an overhead traffic message sign",
    description:
      "Integrated control, monitoring and field equipment for highways, tollways and tunnels.",
    capabilities: [
      "ATMS, ATCC & toll lane controllers",
      "Loop detectors, VMS, VIDS & CCTV",
      "Tunnel PLC & SCADA integration",
      "Ventilation, lighting & electrical monitoring",
      "Safety interfaces & roadside cabinets",
    ],
    groups: ["infrastructure-solutions", "highway-solutions"],
  },
  {
    title: "Solar & Energy Solutions",
    short: "Energy beyond the grid.",
    href: "/solar-solution-providers",
    image: "/new-images/Solar%20Solutions.webp",
    cardImage: "/images/home page/2.webp",
    cardImageAlt:
      "Solar panel powering a pole-mounted surveillance camera and equipment cabinet",
    cardImagePosition: "center top",
    description:
      "Solar infrastructure, energy storage and remote monitoring, from supply to site installation.",
    capabilities: [
      "LiFePO₄ batteries & solar panels",
      "MPPT controllers & solar inverters",
      "Solar lighting & remote monitoring",
      "Earthing & lightning protection",
      "Equipment supply, installation & commissioning",
    ],
    groups: ["solar-solutions", "lfp-batteries"],
  },
  {
    title: "Digital & Monitoring Solutions",
    short: "Clarity across your operations.",
    href: "/field-instruments",
    image: "/new-images/digital-monitoring-solutions.webp",
    cardImage: "/images/home page/3.webp",
    cardImageAlt:
      "Illustration of industrial monitoring dashboards, asset management and field instruments",
    description:
      "Energy visibility, asset management and instrumentation that connect your operational data.",
    capabilities: [
      "Energy monitoring & reporting",
      "Asset registers & maintenance history",
      "Field instrumentation & condition monitoring",
      "RFID tracing & tracking",
      "Alarm management, sensors & IoT",
    ],
    groups: ["field-instruments"],
  },
  tunnelSolution,
];
export const projects = [
  {
    id: "jhansi-solar",
    name: "Jhansi solar infrastructure",
    client: "Jhansi Lalitpur & Jhansi Vigakhet Tollways",
    category: "Solar infrastructure",
    status: "Completed",
    image: "/profile/image62.jpeg",
    gallery: [
      "/profile/image60.jpeg",
      "/profile/image61.jpeg",
      "/profile/image63.jpeg",
      "/profile/image64.jpeg",
    ],
    description:
      "Complete solar-system supply and installation for two tollway projects.",
    scope: [
      "Solar power for CCTV / PTZ, VMS and VASD equipment",
      "Exelcius-manufactured batteries and AC–DC converters",
      "Battery and inverter cabinets, solar panels and poles",
      "Earthing, lightning arresters and field installation",
    ],
    source: "Company profile, slides 27–32",
    solution: 3,
  },
  {
    id: "tunnel-systems",
    name: "Tunnel control & electrical systems",
    client: "Mandi, Jammu, Kangara, Rudraprayag & Daatkali",
    category: "Tunnel automation",
    status: "Completed portfolio",
    image: "/profile/image40.png",
    gallery: [],
    description:
      "Tunnel project experience covering automation, electrical systems and power management.",
    scope: [
      "Mandi: load management and DG synchronization projects",
      "Completed tunnel projects at Jammu and Kangara",
      "Completed projects at Rudraprayag and Daatkali",
      "PLC, SCADA and integrated monitoring capabilities",
    ],
    note: "Image: indicative SCADA screen from the supplied tunnel manual. It is a technical interface, not an installation photograph.",
    source: "Company profile, slides 17–21 and 41",
    solution: 2,
  },
  {
    id: "hindalco",
    name: "Hindalco industrial & digital systems",
    client: "Hindalco Industries, India",
    category: "Digital solutions",
    status: "Completed",
    image: "/images/testimonial-img/3.webp",
    gallery: [],
    description:
      "Asset management software and PLC expansion for the smelter plant.",
    scope: [
      "Asset management software project completed",
      "PLC expansion for the smelter plant",
      "Energy monitoring system supplied and installed",
    ],
    note: "Portrait: Ravi Kumar Gupta, Manager, E&I, Cast House (Smelter), from the original testimonial. No project photograph is assigned to this record.",
    source: "Company profile, slides 12 and 43; original website testimonial",
    solution: 4,
  },
  {
    id: "jltl-demo",
    name: "JLTL smart solar lighting",
    client: "Jhansi–Lalitpur Tollway",
    category: "Solar infrastructure",
    status: "Two-system demonstration",
    image: "/profile/image71.png",
    gallery: [],
    description:
      "Two solar lighting demonstration systems supplied and installed at chainages 33+420 and 33+735.",
    scope: [
      "550 W PV, 150 Ah battery and 150 W LED lighting",
      "MPPT control and remote monitoring",
      "Pole, foundation, earthing and commissioning",
    ],
    note: "The 1,300-pole scheme is a proposed rollout. This record describes only the two installed demonstration systems.",
    source: "Company profile, slides 33–38",
    solution: 3,
  },
  {
    id: "global-engineering",
    name: "Global Engineering electroplating plants",
    client: "Global Engineering, India",
    category: "Industrial automation",
    status: "Completed",
    image: null,
    gallery: [],
    description:
      "Two electroplating plant projects, including electrical and automation systems.",
    scope: [
      "Electrical systems",
      "Process automation for two electroplating plants",
    ],
    source: "Company profile, slide 43",
    solution: 0,
  },
  {
    id: "railways",
    name: "Indian Railways yard & train systems",
    client: "Indian Railways, India",
    category: "Highway infrastructure",
    status: "Completed",
    image: null,
    gallery: [],
    description: "Project completed for railway yard and train systems.",
    scope: ["Yard and train systems project"],
    source: "Company profile, slide 42",
    solution: 2,
  },
  {
    id: "kengic",
    name: "KENGIC warehouse automation",
    client: "KENGIC, China",
    category: "Industrial automation",
    status: "Systems supplied",
    image: null,
    gallery: [],
    description:
      "Electrical and automation systems supplied for warehouse projects.",
    scope: ["Electrical systems", "Warehouse automation systems"],
    source: "Company profile, slide 42",
    solution: 0,
  },
  {
    id: "star-cement",
    name: "Star Cement grinding control",
    client: "Star Cement, India",
    category: "Electrical engineering",
    status: "Systems supplied",
    image: null,
    gallery: [],
    description: "PCC, MCC and VFD systems supplied for grinding control.",
    scope: ["PCC panels", "MCC systems", "VFD systems for grinding control"],
    source: "Company profile, slide 43",
    solution: 1,
  },
  {
    id: "nuberg",
    name: "Nuberg oxygen plant",
    client: "Nuberg, India",
    category: "Industrial automation",
    status: "Systems supplied",
    image: null,
    gallery: [],
    description: "PLC and electrical systems supplied for an oxygen plant.",
    scope: ["PLC systems", "Electrical systems"],
    source: "Company profile, slide 43",
    solution: 0,
  },
  {
    id: "bhari",
    name: "Bhari Infra ATMS panels",
    client: "Bhari Infra, India",
    category: "Highway infrastructure",
    status: "Panels supplied",
    image: null,
    gallery: [],
    description: "Panels supplied for ATMS projects.",
    scope: ["ATMS panel supply"],
    source: "Company profile, slide 42",
    solution: 2,
  },
  {
    id: "trafiksol",
    name: "TrafikSol traffic & tunnel panels",
    client: "TrafikSol, India",
    category: "Highway infrastructure",
    status: "Panels supplied",
    image: null,
    gallery: [],
    description: "Panels supplied for TMS, ATMS and tunnel projects.",
    scope: ["TMS panels", "ATMS panels", "Tunnel panels"],
    source: "Company profile, slide 42",
    solution: 2,
  },
  {
    id: "vaaan",
    name: "VaaaN Infra ATMS systems",
    client: "VaaaN Infra, India",
    category: "Highway infrastructure",
    status: "Panels supplied",
    image: null,
    gallery: [],
    description: "Electrical panels supplied for ATMS projects.",
    scope: ["ATMS electrical panel supply"],
    source: "Company profile, slide 42",
    solution: 2,
  },
];
export const industries = [
  "Highways & Railways",
  "Manufacturing",
  "Power Plants",
  "Cement",
  "Metals",
  "Chemicals & Agrochemicals",
  "Pulp & Paper",
  "Food & Beverage",
  "Sugar & Fertilizers",
  "Logistics & Warehousing",
];
export const clients = [
  { name: "Hindalco", image: "image84.png" },
  { name: "Cube Highways", image: "image85.png" },
  { name: "TrafikSol", image: "image86.png" },
  { name: "JSW Steel", image: "image87.png" },
  { name: "Indian Railways", image: "image89.png" },
  { name: "Star Cement", image: "image94.png" },
];
export const advantages = [
  [
    "Engineering expertise",
    "Mechanical, electrical, automation, instrumentation and information systems expertise.",
  ],
  [
    "Integrated solutions",
    "Control, power and monitoring engineered to work together.",
  ],
  [
    "Manufacturing capabilities",
    "Panels, batteries, roadside cabinets and highway equipment.",
  ],
  [
    "Project execution",
    "Equipment supply, site installation, testing and commissioning.",
  ],
  [
    "Technical support",
    "Programming, maintenance, upgrades and after-sales assistance.",
  ],
  [
    "Customer collaboration",
    "Engineering decisions shaped around your process and project requirements.",
  ],
];
