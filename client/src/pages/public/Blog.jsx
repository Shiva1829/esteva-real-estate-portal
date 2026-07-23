import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cmsAPI } from '../../api/endpoints';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';

const Blog = () => {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    cmsAPI.blogList().then(({ data }) => setPosts(data.posts)).catch(() => setPosts([]));
  }, []);

  if (!posts) return <Spinner fullScreen />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl">Insights & Blog</h1>
      <p className="mt-1 text-sm text-charcoal/60">Market trends, buying guides, and tips from our editorial team.</p>

      {!posts.length ? (
        <div className="mt-8"><EmptyState title="No articles published yet" message="Check back soon for market insights and guides." /></div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post._id} to={`/blog/${post.slug}`} className="card overflow-hidden">
              {post.coverImage && <img src={post.coverImage} alt="" className="h-40 w-full object-cover" />}
              <div className="p-5">
                <h3 className="font-display text-lg text-ink">{post.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-charcoal/60">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Blog;
