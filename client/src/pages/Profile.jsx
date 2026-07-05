import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProfile, followUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const { data } = await getProfile(id);
      setProfile(data.user);
      setPosts(data.posts);
      setIsFollowing(data.user.followers.some(f => f._id === user?.id));
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  const handleFollow = async () => {
    try {
      const { data } = await followUser(id);
      setIsFollowing(data.isFollowing);
      setMessage(data.message);
      fetchProfile();
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-blue-600 text-xl">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white px-6 py-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1
            className="text-2xl font-bold cursor-pointer"
            onClick={() => navigate('/feed')}
          >
            📱 SocialFeed
          </h1>
          <button
            onClick={() => navigate('/feed')}
            className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-blue-100"
          >
            Back to Feed
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {profile?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{profile?.name}</h2>
              <p className="text-gray-500">{profile?.email}</p>
              <p className="text-gray-600 mt-1">{profile?.bio || 'No bio yet'}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{posts.length}</p>
              <p className="text-gray-500 text-sm">Posts</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{profile?.followers?.length}</p>
              <p className="text-gray-500 text-sm">Followers</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{profile?.following?.length}</p>
              <p className="text-gray-500 text-sm">Following</p>
            </div>
          </div>

          {message && (
            <div className="bg-green-100 text-green-600 p-2 rounded mb-3">
              {message}
            </div>
          )}

          {/* Follow Button */}
          {user?.id !== id && (
            <button
              onClick={handleFollow}
              className={`w-full py-2 rounded transition ${
                isFollowing
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>

        {/* User Posts */}
        <h3 className="text-xl font-bold text-gray-800 mb-4">Posts</h3>
        {posts.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No posts yet!</p>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post._id} className="bg-white rounded-lg shadow-md p-6">
                <p className="text-gray-800">{post.content}</p>
                <div className="flex gap-4 mt-3 text-gray-500 text-sm">
                  <span>👍 {post.likes.length} Likes</span>
                  <span>💬 {post.comments.length} Comments</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;