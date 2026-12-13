import { Link } from 'react-router-dom';
import { Clock } from 'iconsax-reactjs';
import { formatDate } from '../format';

export default function PostCard({ post, large = false }) {
  return (
    <article className={large ? 'post-card post-card-large' : 'post-card'}>
      {post.coverImage && (
        <Link to={`/articles/${post.slug}`} className="post-card-image" tabIndex={-1}>
          <img src={post.coverImage} alt="" loading="lazy" />
        </Link>
      )}
      <div className="post-card-body">
        {post.category && <span className="kicker">{post.category.name}</span>}
        <h3>
          <Link to={`/articles/${post.slug}`}>{post.title}</Link>
        </h3>
        {post.excerpt && <p>{post.excerpt}</p>}
        <div className="byline">
          <span>{post.author?.name ?? 'Unknown author'}</span>
          <span>{formatDate(post.publishedAt)}</span>
          <span className="byline-icon"><Clock size={14} /> {post.readingTime} min read</span>
        </div>
      </div>
    </article>
  );
}
