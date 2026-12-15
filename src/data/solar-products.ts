import type legacyPages from "./legacy.json";
import { batteryHtml, batteryReportImage } from "./solar-battery-120-ah";
import { batteryHtml230, batteryReportImage230 } from "./solar-battery-230-ah";
import { batteryHtml310, batteryReportImage310 } from "./solar-battery-310-ah";
import { html35, reportImage35 } from "./solar-inverter-3-5";
import { siteUrl } from "./site";

const heading = "2.5 kVA MPPT Solar Inverter";
const slug = "2-5-kva-mppt-solar-inverter";
const url = "/" + slug;
const description = "Model SMP0025ED111B is a single-phase off-grid solar inverter rated at 2.5 kVA and 2.0 kW, with integrated MPPT and a nominal 25.6 V DC lithium-ion battery input.";
const reportImage = "/new-images/Solar%20and%20Energy%20solutions/2.5kvainverterreport.webp";
const inverterDetailImage = {
  src: "/new-images/Solar%20and%20Energy%20solutions/2.5kvainverter.webp",
  width: 1386,
  height: 1135,
};
const heading35 = "3.5 kVA MPPT Solar Inverter";
const slug35 = "3-5-kva-mppt-solar-inverter";
const url35 = "/" + slug35;
const description35 = "Model SMP0035ED11D01 is a single-phase standalone solar inverter rated at 3.5 kVA and 2.8 kW, with integrated MPPT and a nominal 48 V DC lithium-ion battery input.";

const html = `
<h2>Product Overview</h2>
<p>The 2.5 kVA MPPT Solar Inverter (model SMP0025ED111B) is a single-phase off-grid inverter for photovoltaic and lithium-ion battery systems. It supplies solar and battery-backed circuits within the inverter’s AC and DC ratings.</p>
<ul>
  <li><strong>Rated active power:</strong> 2.0 kW</li>
  <li><strong>Rated power factor:</strong> 0.8</li>
  <li><strong>Nominal battery voltage:</strong> 25.6 V DC</li>
  <li><strong>Nominal output voltage:</strong> 220 V AC</li>
</ul>

<h2>Electrical Specifications</h2>
<h3>Power Ratings</h3>
<ul>
  <li><strong>Apparent power:</strong> 2.5 kVA</li>
  <li><strong>Rated power factor:</strong> 0.8</li>
  <li><strong>Active power:</strong> 2.0 kW (2.5 kVA × 0.8)</li>
</ul>
<h3>AC Mains Input</h3>
<ul>
  <li><strong>Nominal input voltage:</strong> 220 V AC</li>
  <li><strong>Input current:</strong> 13 A</li>
  <li><strong>Frequency:</strong> 50 Hz</li>
  <li><strong>Phase:</strong> Single-phase</li>
</ul>
<h3>AC Output</h3>
<ul>
  <li><strong>Nominal output voltage:</strong> 220 V AC</li>
  <li><strong>Output current:</strong> 11.37 A</li>
  <li><strong>Frequency:</strong> 50 Hz</li>
  <li><strong>Phase:</strong> Single-phase</li>
</ul>
<h3>Battery Specifications</h3>
<ul>
  <li><strong>Battery type:</strong> Lithium-ion</li>
  <li><strong>Nominal battery voltage:</strong> 25.6 V DC</li>
  <li><strong>Battery input current:</strong> 98 A (nameplate rating)</li>
</ul>
<p>Compatible battery and battery management system (BMS) to be confirmed.</p>
<h3>Solar PV Specifications</h3>
<ul>
  <li><strong>Solar control:</strong> Integrated Maximum Power Point Tracking (MPPT)</li>
  <li><strong>PV voltage range:</strong> 36–100 V DC</li>
  <li><strong>Maximum PV input voltage:</strong> 100 V DC</li>
  <li><strong>Maximum PV input current:</strong> 58 A</li>
  <li><strong>Short-circuit current rating (Isc):</strong> 60 A</li>
</ul>

<h2>Enclosure and Installation</h2>
<ul>
  <li><strong>Equipment type:</strong> Fixed, stationary equipment</li>
  <li><strong>Connection type:</strong> Permanent mains connection</li>
  <li><strong>Electrical protection class:</strong> Class I</li>
  <li><strong>Protective earthing:</strong> Provided</li>
  <li><strong>Ingress protection:</strong> IP21</li>
  <li><strong>Installation environment:</strong> Indoor conditional</li>
  <li><strong>Pollution degree:</strong> 2</li>
  <li><strong>Operating temperature:</strong> 0°C to 50°C</li>
  <li><strong>Sample weight:</strong> 24.5 kg</li>
  <li><strong>Mains overvoltage category:</strong> OVC III</li>
  <li><strong>PV overvoltage category:</strong> OVC II</li>
</ul>

<h2>Operating Modes</h2>
<h3>Mains Mode</h3>
<p>Uses single-phase AC mains input.</p>
<h3>PV Mode</h3>
<p>Converts solar DC power into single-phase AC power. The integrated MPPT controller tracks the solar array’s maximum power point.</p>
<h3>Battery Mode</h3>
<p>Converts battery DC power into single-phase AC power.</p>
<p>Delhi Test House evaluated all three operating modes.</p>

<h2>Electrical Performance Test Results</h2>
<p>Measured values apply to the tested sample under the stated test conditions.</p>
<h3>Mains Mode</h3>
<ul>
  <li>198 V AC input, 198 V AC output, 1.959 kW output power.</li>
  <li>220 V AC input, 220 V AC output, 2.000 kW output power.</li>
  <li>242 V AC input, 242 V AC output, 2.000 kW output power.</li>
</ul>
<p>AC output followed the applied mains voltage.</p>
<h3>PV Mode</h3>
<ul>
  <li>36 V DC input at 58 A, 220 V AC output, 1.840 kW output power.</li>
  <li>100 V DC input at 22.05 A, 220 V AC output, 2.001 kW output power.</li>
</ul>
<h3>Battery Mode</h3>
<p>25.6 V DC input at 81.41 A, 220 V AC output, 2.001 kW output power.</p>
<h3>AC Output with Resistive Load</h3>
<ul>
  <li><strong>PV input at 36 V DC:</strong> 218.9 V AC output at 49.9 Hz.</li>
  <li><strong>PV input at 100 V DC:</strong> 219.9 V AC output at 49.9 Hz.</li>
  <li><strong>Battery input at 25.6 V DC:</strong> 219.7 V AC output at 50.0 Hz.</li>
</ul>

<h2>Safety Standards</h2>
<p>According to the Delhi Test House report, the tested inverter sample met the applicable safety requirements of:</p>
<ul>
  <li>IS 16221 (Part 2):2015</li>
  <li>IEC 62109-2:2011</li>
  <li>IS 16221 (Part 1):2016</li>
  <li>IEC 62109-1:2010</li>
</ul>

<h2>Safety Testing and Protection</h2>
<ul>
  <li><strong>Thermal test:</strong> Passed at 50°C ambient temperature in mains, PV and battery modes.</li>
  <li><strong>Output short-circuit test:</strong> Output stopped immediately during the reported tests in mains, PV and battery modes.</li>
  <li><strong>Protective bonding:</strong> Passed. Measured resistance was 21.25 milliohms at a test current of 32 A.</li>
  <li><strong>Touch current:</strong> Measured 0.51 mA against a permitted limit of 3.5 mA.</li>
  <li><strong>Electric strength and impulse withstand:</strong> Passed for the listed test paths and applied voltages.</li>
</ul>

<h2>Laboratory Testing Details</h2>
<ul>
  <li><strong>Testing laboratory:</strong> Delhi Test House</li>
  <li><strong>Test report number:</strong> 261660251010KUNE10000</li>
  <li><strong>Report issue date:</strong> <time datetime="2026-04-21">21 April 2026</time></li>
  <li><strong>ULR number:</strong> TC14619260000000722F</li>
</ul>
<p><a href="${reportImage}" data-product-report aria-haspopup="dialog" aria-controls="product-report-dialog">View the test Report summary</a></p>

<h2>Typical Applications</h2>
<ul>
  <li>Off-grid solar installations</li>
  <li>Battery backup systems</li>
  <li>Selected lighting circuits</li>
  <li>Selected office circuits</li>
  <li>Small commercial circuits</li>
</ul>
<p>Check running load and starting demand before selecting equipment for backup.</p>

<h2>Ordering and Installation Requirements</h2>
<h3>Information Required When Ordering</h3>
<ul>
  <li>Load in watts and VA</li>
  <li>Starting demand</li>
  <li>Target backup time</li>
  <li>Battery details</li>
  <li>Battery management system (BMS) details</li>
  <li>Proposed PV array</li>
</ul>
<h3>Installation Details to Confirm</h3>
<ul>
  <li>Supported battery charge profile</li>
  <li>Permitted PV array sizing</li>
  <li>Required electrical protection</li>
  <li>Installation clearances</li>
</ul>
<h3>Additional Data to Request if Required by the Load</h3>
<ul>
  <li>Output waveform</li>
  <li>Surge data</li>
  <li>Transfer-time data</li>
</ul>`;

const batteryHeading = "25.6 V 120 Ah LiFePO₄ Battery";
const batterySlug = "25-6-v-120-ah-lifepo4-battery";
const batteryUrl = "/" + batterySlug;
const batteryDescription = "Model EA-120-25.6V is a rechargeable 120 Ah lithium iron phosphate battery with 3.072 kWh of nominal energy and an integrated BMS for compatible 24 V-class solar PV and backup power systems.";
const batteryDetailImage = {
  src: "/new-images/Solar%20and%20Energy%20solutions/120AH_25.6.webp",
  width: 1097,
  height: 1434,
};
const batteryHeading230 = "48 V 230 Ah LiFePO₄ Battery";
const batterySlug230 = "48-v-230-ah-lifepo4-battery";
const batteryUrl230 = "/" + batterySlug230;
const batteryDescription230 = "Model EA-230-48V is a rechargeable 230 Ah lithium iron phosphate battery with 11.04 kWh of nominal energy and an integrated BMS for compatible 48 V-class solar PV and backup power systems.";
const batteryDetailImage230 = {
  src: "/new-images/Solar%20and%20Energy%20solutions/48V.webp",
  width: 1456,
  height: 1080,
};
const batteryHeading310 = "25.6 V 310 Ah LiFePO₄ Battery";
const batterySlug310 = "25-6-v-310-ah-lifepo4-battery";
const batteryUrl310 = "/" + batterySlug310;
const batteryDescription310 = "Model EA-310-25.6V is a rechargeable 310 Ah lithium iron phosphate battery with 7.936 kWh of nominal energy and an integrated BMS for compatible 24 V-class solar PV and backup power systems.";
const batteryDetailImage310 = {
  src: "/new-images/Solar%20and%20Energy%20solutions/310AH.webp",
  width: 1319,
  height: 1193,
};

type SolarProduct = (typeof legacyPages)[number] & {
  detailImage?: { src: string; width: number; height: number };
  reportImage?: { src: string; width: number; height: number; alt: string };
};

export const solarProducts: SolarProduct[] = [
  {
    slug,
    file: slug,
    url,
    title: heading + " | Exelcius Automation",
    description,
    canonical: siteUrl + url,
    keywords: "2.5 kVA MPPT solar inverter, SMP0025ED111B, off-grid solar inverter",
    heading,
    group: "solar-solutions",
    dbId: "",
    content: html,
    staticText: description,
    images: ["/new-images/Solar and Energy solutions/2.5kvainverter.webp", reportImage],
    detailImage: inverterDetailImage,
    reportImage: {
      src: reportImage,
      width: 617,
      height: 837,
      alt: "Delhi Test House test report summary for the SMP0025ED111B solar inverter",
    },
    links: [],
    schemas: [],
    presentation: "Product detail with electrical specifications and test results",
    retain: "Product specifications, test results, and ordering and installation requirements",
    html,
  },
  {
    slug: slug35,
    file: slug35,
    url: url35,
    title: heading35 + " | Exelcius Automation",
    description: description35,
    canonical: siteUrl + url35,
    keywords: "3.5 kVA MPPT solar inverter, SMP0035ED11D01, standalone solar inverter",
    heading: heading35,
    group: "solar-solutions",
    dbId: "",
    content: html35,
    staticText: description35,
    images: [inverterDetailImage.src, reportImage35],
    detailImage: inverterDetailImage,
    reportImage: {
      src: reportImage35,
      width: 618,
      height: 838,
      alt: "Delhi Test House test report summary for the SMP0035ED11D01 solar inverter",
    },
    links: [],
    schemas: [],
    presentation: "Product detail with electrical specifications and test results",
    retain: "Product specifications, test results, and load selection and ordering requirements",
    html: html35,
  },
  {
    slug: batterySlug,
    file: batterySlug,
    url: batteryUrl,
    title: batteryHeading + " | Exelcius Automation",
    description: batteryDescription,
    canonical: siteUrl + batteryUrl,
    keywords: "25.6 V 120 Ah LiFePO4 battery, EA-120-25.6V, solar energy storage battery",
    heading: batteryHeading,
    group: "solar-solutions",
    dbId: "",
    content: batteryHtml,
    staticText: batteryDescription,
    images: [batteryDetailImage.src, batteryReportImage],
    detailImage: batteryDetailImage,
    reportImage: {
      src: batteryReportImage,
      width: 593,
      height: 797,
      alt: "Delhi Test House test report summary for the EA-120-25.6V LiFePO₄ battery",
    },
    links: [],
    schemas: [],
    presentation: "Product detail with battery specifications and test results",
    retain: "Battery specifications, test results, and system selection and installation requirements",
    html: batteryHtml,
  },
  {
    slug: batterySlug230,
    file: batterySlug230,
    url: batteryUrl230,
    title: batteryHeading230 + " | Exelcius Automation",
    description: batteryDescription230,
    canonical: siteUrl + batteryUrl230,
    keywords: "48 V 230 Ah LiFePO4 battery, EA-230-48V, solar energy storage battery",
    heading: batteryHeading230,
    group: "solar-solutions",
    dbId: "",
    content: batteryHtml230,
    staticText: batteryDescription230,
    images: [batteryDetailImage230.src, batteryReportImage230],
    detailImage: batteryDetailImage230,
    reportImage: {
      src: batteryReportImage230,
      width: 591,
      height: 795,
      alt: "Delhi Test House test report summary for the EA-230-48V LiFePO₄ battery",
    },
    links: [],
    schemas: [],
    presentation: "Product detail with battery specifications and test results",
    retain: "Battery specifications, test results, and system selection and installation requirements",
    html: batteryHtml230,
  },
  {
    slug: batterySlug310,
    file: batterySlug310,
    url: batteryUrl310,
    title: batteryHeading310 + " | Exelcius Automation",
    description: batteryDescription310,
    canonical: siteUrl + batteryUrl310,
    keywords: "25.6 V 310 Ah LiFePO4 battery, EA-310-25.6V, solar energy storage battery",
    heading: batteryHeading310,
    group: "solar-solutions",
    dbId: "",
    content: batteryHtml310,
    staticText: batteryDescription310,
    images: [batteryDetailImage310.src, batteryReportImage310],
    detailImage: batteryDetailImage310,
    reportImage: {
      src: batteryReportImage310,
      width: 595,
      height: 792,
      alt: "Delhi Test House test report summary for the EA-310-25.6V LiFePO₄ battery",
    },
    links: [],
    schemas: [],
    presentation: "Product detail with battery specifications and test results",
    retain: "Battery specifications, test results, and system selection and installation requirements",
    html: batteryHtml310,
  },
];
