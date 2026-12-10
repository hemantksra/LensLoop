// This component displays a single compact photography card in the gallery grid.
function PostCard({ post, users, onSelect }) {
  // Find the photographer's account so we can show their username above the photo.
  const author = users.find((user) => user.id === post.authorId);
  const authorUsername = author ? author.username : "unknown";

  return (
    <article
      className="post-card grid-post-card"
      onClick={() => onSelect(post.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(post.id);
        }
      }}
    >
      {/* Displays the photographer's username above the image */}
      <div className="post-header">
        <span className="post-author">@{authorUsername}</span>
      </div>

      {/* Displays the uploaded photograph */}
      <div className="post-image-wrapper grid-image-wrapper">
        <img
          src={post.imageData}
          alt={post.caption || `Photograph by @${authorUsername}`}
          className="post-image grid-post-image"
        />
      </div>
    </article>
  );
}

export default PostCard;
