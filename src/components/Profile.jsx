// This component displays the currently logged-in user's profile and their uploaded photographs.
function Profile({ currentUser, posts, onBackToHome, onCreatePost }) {
  // Use .filter() to get only the posts uploaded by the logged-in user.
  const userPosts = posts
    .filter((post) => post.authorId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <section className="profile-container">
      {/* User details card */}
      <div className="profile-header-card">
        <div className="profile-info">
          <h2 className="profile-name">{currentUser.fullName}</h2>
          <p className="profile-username">@{currentUser.username}</p>
          <p className="profile-email">{currentUser.email}</p>
          <p className="profile-stats">
            <strong>{userPosts.length}</strong>{" "}
            {userPosts.length === 1 ? "Post" : "Posts"}
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={onBackToHome}
        >
          Back to Home
        </button>
      </div>

      {/* User's uploaded photographs grid or empty-state message */}
      <div className="profile-gallery-section">
        <h3 className="gallery-heading">My Photographs</h3>

        {userPosts.length === 0 ? (
          <div className="empty-state-card">
            <p>You have not published any photographs yet.</p>
            <button
              type="button"
              className="primary-button"
              onClick={onCreatePost}
            >
              Upload Your First Photo
            </button>
          </div>
        ) : (
          /* Map over the user's posts to display them in a responsive photo grid */
          <div className="profile-grid">
            {userPosts.map((post) => (
              <div key={post.id} className="profile-grid-item">
                <img
                  src={post.imageData}
                  alt={post.caption || "Uploaded photograph"}
                  className="profile-grid-image"
                />
                {post.caption && (
                  <p className="profile-grid-caption">{post.caption}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Profile;
