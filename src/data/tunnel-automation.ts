import type legacyPages from "./legacy.json";

export const tunnelSystems = [
  {
    id: "tunnel-ventilation",
    title: "Tunnel Ventilation System",
    description: "Ventilation control supports the management of air quality, pollution and harmful gas emissions within a tunnel. Integrating fans, environmental monitoring and control systems helps operators respond to changing tunnel conditions, including smoke during a fire.",
  },
  {
    id: "traffic-lights",
    title: "Traffic Lights",
    description: "Traffic lights communicate stop and proceed instructions to drivers at tunnel entrances and controlled sections. Connecting signals to the tunnel control system helps operators manage access and coordinate traffic during incidents or maintenance.",
  },
  {
    id: "overheight-vehicle-detection",
    title: "Overheight Vehicle Detection",
    description: "Detection equipment identifies vehicles that exceed the permitted tunnel clearance before they enter. Advance warnings allow drivers and the control room to respond before an overheight vehicle reaches the tunnel.",
  },
  {
    id: "traffic-logging",
    title: "Traffic Logging Equipment",
    description: "Traffic logging equipment estimates and records the speed range of passing vehicles. These records support traffic monitoring and help operators review vehicle movement through the tunnel.",
  },
  {
    id: "variable-message-signs",
    title: "Variable Message Signs",
    description: "Variable message signs display traffic control information, warnings and operational instructions to tunnel users. Control room integration allows messages to be updated to reflect tunnel conditions and traffic restrictions.",
  },
  {
    id: "cctv-monitoring",
    title: "CCTV Monitoring System",
    description: "CCTV gives operators visual coverage of traffic and activity within the tunnel. Connected camera views support traffic supervision, incident assessment and coordination of the operational response.",
  },
  {
    id: "incident-detection",
    title: "Incident Detection Function",
    description: "Incident detection functions alert the control room when an unforeseen event is detected in the tunnel. Linking alerts with monitoring systems helps operators assess the situation and coordinate an appropriate response.",
  },
  {
    id: "emergency-call-system",
    title: "Emergency Call System",
    description: "Emergency call systems provide a communication link between tunnel users, employees and the control room. They allow people to report a problem, request assistance and receive instructions from operators.",
  },
  {
    id: "integrated-tunnel-control",
    title: "Integrated Tunnel Control System",
    description: "An integrated tunnel control system connects tunnel equipment with Supervisory Control and Data Acquisition (SCADA). It brings monitoring, equipment status and alarms into a central interface to support continuous supervision and coordinated control.",
  },
];

export const tunnelSolution = {
  title: "Tunnel Automation",
  short: "Connected control throughout the tunnel.",
  href: "/tunnel-automation",
  image: "/new-images/tunnels.webp",
  cardImage: "/images/solutions/highway-tunnel-automation.png",
  cardImageAlt: "Tunnel automation and infrastructure systems",
  cardImagePosition: "center",
  description: "Integrated ventilation, traffic monitoring, communication and SCADA control for tunnel operations.",
  capabilities: [
    "Tunnel ventilation & environmental monitoring",
    "Traffic signals, vehicle detection & logging",
    "Variable message signs & CCTV monitoring",
    "Incident detection & emergency communication",
    "Integrated tunnel control & SCADA",
  ],
  groups: ["tunnel-automation"],
};

const html = `<h1>Tunnel Automation</h1>
<p>Connected monitoring and control bring the tunnel's ventilation, traffic, communication and operational systems together. Our tunnel automation scope covers the following systems, with integration into the control room for coordinated supervision.</p>
${tunnelSystems.map(system => `<h2 id="${system.id}">${system.title}</h2><p>${system.description}</p>`).join("\n")}`;

export const tunnelPage: (typeof legacyPages)[number] = {
  slug: "tunnel-automation",
  file: "tunnel-automation",
  url: "/tunnel-automation",
  title: "Tunnel Automation & Integrated Control Systems | Exelcius Automation",
  description: tunnelSolution.description,
  canonical: "https://www.exelciusautomation.com/tunnel-automation",
  keywords: "Tunnel Automation, Tunnel Ventilation, Tunnel SCADA, Tunnel Traffic Monitoring, Emergency Call Systems",
  heading: "Tunnel Automation",
  group: "tunnel-automation",
  dbId: "",
  content: html,
  staticText: "Tunnel Automation " + tunnelSystems.map(system => system.title + ": " + system.description).join(" "),
  images: [],
  links: [],
  schemas: [],
  presentation: "Solution detail with system navigation and integrated tunnel control content",
  retain: "Tunnel automation systems and descriptions",
  html,
};
