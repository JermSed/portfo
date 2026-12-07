import ProjectDemo from './ProjectDemo';
import { projectStories } from '../data/project-stories';

export default function ProjectsGrid({ items }) {
  if (!items?.length) return null;
  return <section aria-labelledby="projects-heading" className="selected-work">
    <div className="section-heading"><h2 id="projects-heading">Projects</h2></div>
    <div className="portfolio-projects">{items.map((project,i)=>{
      const entry=Object.entries(projectStories).find(([,story])=>story.name===project.name);
      if(!entry)return null;
      const [slug,story]=entry;
      return <article key={slug} className="portfolio-project project-card">
        <div className="project-case-link">
          <div className={`project-cover project-card-${i}`}><ProjectDemo slug={slug}/></div>
          <div className="project-summary"><div className="project-title-row"><h3>{project.name}</h3></div><p className="project-subtitle">{story.headline}</p></div>
        </div>
      </article>;
    })}</div>
  </section>;
}
