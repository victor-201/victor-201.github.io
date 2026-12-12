import React from "react";
import { useParams } from "react-router-dom";
import { SEO } from "@/infra/SEO";

function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <>
      <SEO title={`${slug} — Case Study`} />
      <div className="container mx-auto px-4 pb-24 pt-24 text-foreground">
        <h1 className="mb-8 text-4xl">Project: {slug}</h1>
        <p className="text-muted-foreground">Project detail page — coming soon.</p>
      </div>
    </>
  );
}

export default ProjectDetailPage;
