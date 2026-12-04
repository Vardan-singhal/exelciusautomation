import Link from "next/link";
import { projects } from "@/data/site";
export default function ProjectGallery() {
  return (
    <>
      <div className="portfolio-grid">
        {projects.map((p) => (
            <Link
              key={p.id}
              href={"/gallery?project=" + p.id}
              className="project-card text-project"
            >
              <div className="project-copy">
                <span className="eyebrow">{p.category}</span>
                <p className="display-h2">{p.name}</p>
                <small>{p.status}</small>
                <p>{p.description}</p>
                <span className="text-link">View Project</span>
              </div>
            </Link>
          ))}
      </div>
    </>
  );
}
