export default function JsonLd({ post }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: new Date(post.published_at).toISOString(),
    author: { "@type": "Person", name: "كتّابنا" },
    image: "http://localhost:8000/hero.jpg",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
