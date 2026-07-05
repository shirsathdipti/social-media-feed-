import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getPosts, createPost, likePost, addComment, deletePost } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Feed = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [commentText, setCommentText] = useState({});
  const [showComments, setShowComments] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data } = await getPosts();
      setPosts(data.posts);
    } catch (err) {
      setError('Failed to fetch posts');
    }
    setLoading(false);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      await createPost({ content, image });
      setContent('');
      setImage('');
      fetchPosts();
    } catch (err) {
      setError('Failed to create post');
    }
  };

  const handleLike = async (id) => {
    try {
      await likePost(id);
      fetchPosts();
    } catch (err) {
      setError('Failed to like post');
    }
  };

  const handleComment = async (id) => {
    if (!commentText[id]?.trim()) return;
    try {
      await addComment(id, { text: commentText[id] });
      setCommentText({ ...commentText, [id]: '' });
      fetchPosts();
    } catch (err) {
      setError('Failed to add comment');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this post?')) {
      try {
        await deletePost(id);
        fetchPosts();
      } catch (err) {
        setError('Failed to delete post');
      }
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-blue-600 text-xl">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white px-6 py-4 shadow-md sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">📱 SocialFeed</h1>
          <div className="flex items-center gap-4">
            <Link to={`/profile/${user?.id}`} className="hover:text-blue-200">
              👤 {user?.name}
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="bg-yellow-400 text-blue-800 px-3 py-1 rounded hover:bg-yellow-500">
                👑 Admin
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-blue-100"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Create Post */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Create Post</h2>
          <form onSubmit={handleCreatePost}>
  <textarea
    value={content}
    onChange={(e) => setContent(e.target.value)}
    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500 resize-none"
    placeholder="What's on your mind?"
    rows="3"
    required
  />
  <input
    type="url"
    value={image}
    onChange={(e) => setImage(e.target.value)}
    className="w-full border border-gray-300 rounded px-3 py-2 mt-2 focus:outline-none focus:border-blue-500"
    placeholder="Image URL (optional)"
  />
  <button
    type="submit"
    className="mt-3 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
  >
    Post
  </button>
</form>
        </div>

        {/* Posts Feed */}
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-xl">No posts yet!</p>
            <p className="text-gray-400">Be the first to post something!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <div key={post._id} className="bg-white rounded-lg shadow-md p-6">
                {/* Post Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {post.author?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <Link
                        to={`/profile/${post.author?._id}`}
                        className="font-semibold text-gray-800 hover:text-blue-600"
                      >
                        {post.author?.name}
                      </Link>
                      <p className="text-xs text-gray-400">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {post.author?._id === user?.id && (
                    <button
                      onClick={() => handleDelete(post._id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      🗑️ Delete
                    </button>
                  )}
                </div>

                {/* Post Content */}
                
<p className="text-gray-800 mb-4">{post.content}</p>
{post.image && (
  <img
    src={post.image}
    alt="post"
    className="w-full rounded-lg mb-4 max-h-96 object-cover"
    onError={(e) => e.target.style.display = 'none'}
  />
)}
                {/* Like & Comment Buttons */}
                <div className="flex items-center gap-4 mb-4 border-t pt-3">
                  <button
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center gap-1 ${
                      post.likes.includes(user?.id)
                        ? 'text-blue-600 font-semibold'
                        : 'text-gray-500'
                    } hover:text-blue-600`}
                  >
                    👍 {post.likes.length} Likes
                  </button>
                  <button
                    onClick={() => setShowComments({
                      ...showComments,
                      [post._id]: !showComments[post._id]
                    })}
                    className="text-gray-500 hover:text-blue-600"
                  >
                    💬 {post.comments.length} Comments
                  </button>
                </div>

                {/* Comments Section */}
                {showComments[post._id] && (
                  <div className="border-t pt-3">
                    {/* Existing Comments */}
                    <div className="space-y-2 mb-3">
                      {post.comments.map((comment, index) => (
                        <div key={index} className="flex gap-2 bg-gray-50 p-2 rounded">
                          <div className="w-7 h-7 bg-blue-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {comment.user?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{comment.user?.name}</p>
                            <p className="text-sm text-gray-600">{comment.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add Comment */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentText[post._id] || ''}
                        onChange={(e) => setCommentText({
                          ...commentText,
                          [post._id]: e.target.value
                        })}
                        className="flex-1 border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:border-blue-500"
                        placeholder="Write a comment..."
                      />
                      <button
                        onClick={() => handleComment(post._id)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Feed;