import { contact } from "@/data/site";

export const enquiryFields = [
  ["name", "Full Name"],
  ["email", "Email"],
  ["phone", "Phone Number"],
  ["product", "Product Name"],
  ["category", "Category Name"],
  ["address", "Address"],
  ["message", "Message"],
] as const;

export function enquiryWhatsApp(number: string) {
  return "https://wa.me/" + number.replace(/\D/g, "") + "?text=" + encodeURIComponent("Hello Exelcius Automation, I would like to discuss an engineering project.");
}

export function enquiryEmail(data: FormData, pageUrl: string, email = contact.email_sales) {
  const company = String(data.get("company") || "").trim();
  const body = (company ? `Company name: ${company}\n` : "") + enquiryFields.map(([name, label]) => `${label}: ${String(data.get(name) || "").trim()}`).join("\n");
  const subject = "Product enquiry — " + String(data.get("product") || "Project requirement").trim();
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body + "\n\nPage: " + pageUrl)}`;
}
