import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cmsAPI } from '../../api/endpoints';
import Spinner from '../../components/ui/Spinner';

const BlogDetail = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cmsAPI.blogPost(slug).then(({ data }) => setPost(data.post)).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner fullScreen />;
  if (!post) return <div className="py-24 text-center">Article not found.</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      {post.coverImage && <img src={post.coverImage} alt="" className="mb-8 h-72 w-full rounded-card object-cover" />}
      <h1 className="text-4xl">{post.title}</h1>
      <p className="mt-2 text-sm text-charcoal/50">By {post.author?.name} • {new Date(post.createdAt).toLocaleDateString()}</p>
      <div className="prose mt-8 max-w-none text-charcoal/80" dangerouslySetInnerHTML={{ __html: post.content }} />
    </div>
  );
};

export default BlogDetail;
