import { useState } from "react";

// This component displays all comments on a post and lets logged-in users add a new comment.
function CommentSection({ comments, users, onAddComment }) {
  // State for the new comment input and any validation/storage error.
  const [commentText, setCommentText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Looks up a commenter's username using their userId.
  function getUsernameById(userId) {
    const matchedUser = users.find((user) => user.id === userId);
    return matchedUser ? matchedUser.username : "unknown";
  }

  // Formats the comment timestamp into a readable date and time.
  function formatCommentTime(isoDate) {
    return new Date(isoDate).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  // Handles comment form submission and prevents empty comments.
  function handleSubmit(event) {
    event.preventDefault();
    const trimmedComment = commentText.trim();

    if (!trimmedComment) {
      setErrorMessage("Please write a comment before submitting.");
      return;
    }

    const result = onAddComment(trimmedComment);

    if (result && !result.success) {
      setErrorMessage(result.error);
      return;
    }

    // Clear input and error after successful submission.
    setCommentText("");
    setErrorMessage("");
  }

  return (
    <div className="comments-section">
      <h4 className="comments-heading">
        Comments ({comments.length})
      </h4>

      {/* List of existing comments rendered using .map() */}
      {comments.length === 0 ? (
        <p className="no-comments-text">No comments yet. Be the first to comment.</p>
      ) : (
        <ul className="comments-list">
          {comments.map((comment) => (
            <li key={comment.id} className="comment-item">
              <div className="comment-main">
                <span className="comment-author">
                  @{getUsernameById(comment.userId)}:
                </span>{" "}
                <span className="comment-text">{comment.text}</span>
              </div>
              <span className="comment-time">
                {formatCommentTime(comment.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Validation or storage error message */}
      {errorMessage && <p className="error-message small-error">{errorMessage}</p>}

      {/* New comment input form */}
      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="comment-input"
          value={commentText}
          onChange={(event) => {
            setCommentText(event.target.value);
            if (errorMessage) {
              setErrorMessage("");
            }
          }}
          placeholder="Write a comment..."
          aria-label="Write a comment"
        />
        <button type="submit" className="secondary-button comment-submit-button">
          Comment
        </button>
      </form>
    </div>
  );
}

export default CommentSection;
