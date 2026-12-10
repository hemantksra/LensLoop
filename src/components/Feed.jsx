import { useState } from "react";
import PostCard from "./PostCard";
import CommentSection from "./CommentSection";

// This component displays the main photography gallery and an enlarged modal when a post is clicked.
function Feed({ posts, users, onAddComment, onCreatePostClick }) {
  // Track which post ID is currently open in the enlarged modal.
  const [selectedPostId, setSelectedPostId] = useState(null);

  // Sort a copy of the posts array so the newest photographs appear first.
  const sortedPosts = [...posts].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  // Look up the selected post from the latest posts array so new comments appear immediately.
  const selectedPost =
    sortedPosts.find((post) => post.id === selectedPostId) || null;

  // Helper to get the author's username for the modal.
  function getAuthorUsername(authorId) {
    const author = users.find((user) => user.id === authorId);
    return author ? author.username : "unknown";
  }

  // Helper to format the post publication date and time.
  function formatPostDate(isoDate) {
    return new Date(isoDate).toLocaleString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <section className="feed-container">
      {/* Show an empty-state message when no photographs have been uploaded yet */}
      {sortedPosts.length === 0 ? (
        <div className="empty-state-card">
          <h2>No photographs yet</h2>
          <p>
            Be the first photographer in LensLoop to share a moment with the
            community.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={onCreatePostClick}
          >
            Create First Post
          </button>
        </div>
      ) : (
        /* Map over all posts and render each one in a responsive gallery grid */
        <div className="feed-grid">
          {sortedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              users={users}
              onSelect={setSelectedPostId}
            />
          ))}
        </div>
      )}

      {/* Enlarged photo and comments modal when a post card is clicked */}
      {selectedPost && (
        <div
          className="post-modal-backdrop"
          onClick={() => setSelectedPostId(null)}
        >
          <div
            className="post-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="post-modal-header">
              <span className="post-author">
                @{getAuthorUsername(selectedPost.authorId)}
              </span>
              <button
                type="button"
                className="modal-close-button"
                aria-label="Close enlarged photo"
                onClick={() => setSelectedPostId(null)}
              >
                ✕
              </button>
            </div>

            <div className="post-modal-image-wrapper">
              <img
                src={selectedPost.imageData}
                alt={
                  selectedPost.caption ||
                  `Photograph by @${getAuthorUsername(selectedPost.authorId)}`
                }
                className="post-modal-image"
              />
            </div>

            <div className="post-body">
              {selectedPost.caption && (
                <p className="post-caption">{selectedPost.caption}</p>
              )}
              <p className="post-date">
                Posted on: {formatPostDate(selectedPost.createdAt)}
              </p>

              <CommentSection
                comments={selectedPost.comments}
                users={users}
                onAddComment={(commentText) =>
                  onAddComment(selectedPost.id, commentText)
                }
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Feed;
