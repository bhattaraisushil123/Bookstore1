
export default function Home() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">
        Welcome to Home Page
      </h1>

      <p className="my-4">
        This is my React Frontend Lab project.
      </p>

      <img
        src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=75&fm=webp"
        srcSet="
          https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=480&q=75&fm=webp 480w,
          https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=75&fm=webp 800w,
          https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=75&fm=webp 1200w
        "
        sizes="(min-width: 64rem) 1024px, 100vw"
        width="1200"
        height="800"
        fetchPriority="high"
        decoding="async"
        alt="Developer workspace with laptop"
        className="h-auto max-w-full rounded-lg"
      />
    </div>
  );
}
