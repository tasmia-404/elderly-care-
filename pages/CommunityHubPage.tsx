import React, { useState, useRef } from 'react';
import { YOUTUBE_PLAYLIST_URL, MOCK_EVENTS } from '../constants';
import { CommunityPost, Comment as CommentType, CommunityEvent, UserData } from '../types';
import { useRelativeTime } from '../hooks/useRelativeTime';
import { 
    PhotoIcon, VideoIcon, CalendarIcon, LocationIcon, UsersIcon, CloseIcon,
    HeartIcon, HeartIconSolid, ChatBubbleIcon, PlayIcon, HeadphonesIcon
} from '../components/icons/Icons';
import CreateEventModal from '../components/CreateEventModal';

// --- Sub-components for better organization ---

const MusicCard: React.FC = () => {
    const openMusicLink = () => {
        window.open(YOUTUBE_PLAYLIST_URL, '_blank', 'noopener,noreferrer');
    };
    
    return (
        <div className="bg-white rounded-2xl shadow-sm p-5 sticky top-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Calming Music</h3>
            <div 
                onClick={openMusicLink}
                className="relative rounded-lg overflow-hidden shadow-lg cursor-pointer group"
            >
                <img src="https://images.unsplash.com/photo-1518655048521-f130df041f66?q=80&w=400" alt="Lofi music" className="w-full h-48 object-cover"/>
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                    <div className="w-16 h-16 flex items-center justify-center bg-white/20 rounded-full border-2 border-white/50 transform group-hover:scale-110 transition-transform">
                        <PlayIcon className="w-8 h-8 text-white" />
                    </div>
                </div>
                 <div className="absolute bottom-0 left-0 p-4 text-white">
                    <h4 className="font-bold text-lg">Lofi Study & Chill</h4>
                    <p className="text-sm opacity-80">Playlist on YouTube</p>
                </div>
            </div>
            <button onClick={openMusicLink} className="w-full mt-5 p-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors flex items-center justify-center gap-2">
                <HeadphonesIcon className="w-5 h-5" />
                Open Playlist
            </button>
        </div>
    );
}


const EventCard: React.FC<{ event: CommunityEvent }> = ({ event }) => (
    <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 hover:shadow-lg hover:border-primary/50 transition-all">
        <p className="font-bold text-primary">{event.title}</p>
        <div className="text-sm text-slate-500 mt-2 space-y-1.5">
            <p className="flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-slate-400"/> {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {event.time}</p>
            <p className="flex items-center gap-2"><LocationIcon className="w-4 h-4 text-slate-400"/> {event.location}</p>
            <p className="flex items-center gap-2"><UsersIcon className="w-4 h-4 text-slate-400"/> {event.going} going</p>
        </div>
    </div>
);

const Timestamp: React.FC<{ date: Date }> = ({ date }) => {
    const relativeTime = useRelativeTime(date);
    return <p className="text-xs text-slate-400">{relativeTime}</p>;
};


const Comment: React.FC<{ comment: CommentType }> = ({ comment }) => {
    const [isLiked, setIsLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(comment.likes);

    const handleLike = () => {
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    };

    return (
        <div className="flex items-start gap-2">
            <img src={comment.user.avatar} alt={comment.user.name} className="w-8 h-8 rounded-full object-cover" />
            <div className="flex-1">
                <div className="bg-slate-100 rounded-lg p-2">
                    <p className="font-semibold text-sm text-slate-800">{comment.user.name}</p>
                    <p className="text-sm text-slate-600">{comment.text}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 pl-2 mt-1">
                    <button onClick={handleLike} className={`font-semibold ${isLiked ? 'text-danger' : 'hover:underline'}`}>Like</button>
                    <span>&middot;</span>
                    {likeCount > 0 && (
                        <div className="flex items-center gap-1">
                            <HeartIconSolid className="w-3 h-3 text-danger" />
                            <span>{likeCount}</span>
                        </div>
                    )}
                     <span>&middot;</span>
                    <Timestamp date={comment.timestamp} />
                </div>
            </div>
        </div>
    );
};


const PostCard: React.FC<{ post: CommunityPost, onAddComment: (postId: string, text: string) => void; userData: UserData | null; isNew?: boolean }> = ({ post, onAddComment, userData, isNew }) => {
    const [likes, setLikes] = useState(post.likes);
    const [isLiked, setIsLiked] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [commentText, setCommentText] = useState('');
    
    const userAvatar = localStorage.getItem('profilePicUrl') || 'https://i.pravatar.cc/150?u=tasmia';


    const handleLike = () => {
        if (!isLiked) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 1000); // Animation duration is 1s
        }
        setLikes(prev => isLiked ? prev - 1 : prev + 1);
        setIsLiked(!isLiked);
    };

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        onAddComment(post.id, commentText);
        setCommentText('');
    };

    return (
        <div className={`bg-white rounded-2xl shadow-sm p-5 ${isNew ? 'animate-fade-in-up' : ''}`}>
            <div className="flex items-center gap-3">
                <img src={post.user.avatar} alt={post.user.name} className="w-12 h-12 rounded-full object-cover" />
                <div>
                    <p className="font-bold text-slate-800">{post.user.name}</p>
                    <Timestamp date={post.timestamp} />
                </div>
            </div>
            {post.text && <p className="my-4 text-slate-700 leading-relaxed">{post.text}</p>}
            {post.media && (
                <div className="my-4 rounded-lg overflow-hidden border">
                    {post.media.type === 'image' ? <img src={post.media.url} alt="Post media" className="w-full object-cover" /> : <video src={post.media.url} controls className="w-full"></video>}
                </div>
            )}
            <div className="flex items-center gap-6 text-sm text-slate-500 py-2">
                <button onClick={handleLike} className={`flex items-center gap-1.5 font-semibold transition-colors ${isLiked ? 'text-danger' : 'hover:text-danger'}`}>
                    {isLiked ? <HeartIconSolid className={`w-5 h-5 ${isAnimating ? 'animate-heartbeat' : ''}`}/> : <HeartIcon className="w-5 h-5"/>} {likes}
                </button>
                <div className="flex items-center gap-1.5">
                    <ChatBubbleIcon className="w-5 h-5" /> {post.comments.length}
                </div>
            </div>
            <div className="mt-2 border-t pt-3 space-y-3">
                {post.comments.map(comment => (
                    <Comment key={comment.id} comment={comment} />
                ))}
            </div>
            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 mt-3 pt-3 border-t">
                <img src={userAvatar} alt={userData?.patientName} className="w-8 h-8 rounded-full object-cover" />
                <input type="text" value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write a comment..." className="flex-1 bg-slate-100 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </form>
        </div>
    );
};

// --- Main Page Component ---

interface MusicAndCommunityPageProps {
    posts: CommunityPost[];
    setPosts: React.Dispatch<React.SetStateAction<CommunityPost[]>>;
    userData: UserData | null;
}

const MusicAndCommunityPage: React.FC<MusicAndCommunityPageProps> = ({ posts, setPosts, userData }) => {
    const [isCreateEventModalOpen, setCreateEventModalOpen] = useState(false);
    const [events, setEvents] = useState(MOCK_EVENTS);
    const [newPostText, setNewPostText] = useState('');
    const [mediaPreview, setMediaPreview] = useState<{ type: 'image' | 'video'; url: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const userAvatar = localStorage.getItem('profilePicUrl') || 'https://i.pravatar.cc/150?u=tasmia';

    const handleMediaSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setMediaPreview({ type: file.type.startsWith('image/') ? 'image' : 'video', url });
        }
    };

    const triggerFileInput = (accept: 'image/*' | 'video/*') => {
        if (fileInputRef.current) {
            fileInputRef.current.accept = accept;
            fileInputRef.current.click();
        }
    };

    const handleCreatePost = () => {
        if ((!newPostText.trim() && !mediaPreview) || !userData) return;

        const newPost: CommunityPost = {
            id: `post-${Date.now()}`,
            user: { name: userData.patientName, avatar: userAvatar },
            text: newPostText,
            likes: 0,
            comments: [],
            timestamp: new Date(),
            media: mediaPreview || undefined,
        };

        setPosts(prevPosts => [newPost, ...prevPosts]);
        setNewPostText('');
        setMediaPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleAddComment = (postId: string, commentText: string) => {
        if (!userData) return;
        const newComment: CommentType = {
            id: `comment-${Date.now()}`,
            user: { name: userData.patientName, avatar: userAvatar },
            text: commentText,
            likes: 0,
            timestamp: new Date(),
        };

        setPosts(prevPosts =>
            prevPosts.map(post =>
                post.id === postId ? { ...post, comments: [...post.comments, newComment] } : post
            )
        );
    };

    return (
        <div className="animate-fade-in-up">
            <div>
                <h2 className="text-3xl font-bold text-slate-800">Music & Community</h2>
                <p className="text-slate-500 mt-2">Listen to music, share, and connect with your peers.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
                <main className="lg:col-span-2 space-y-6">
                    {/* Post Composer */}
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                         <div className="flex items-start gap-3">
                            <img src={userAvatar} alt={userData?.patientName} className="w-12 h-12 rounded-full object-cover" />
                            <textarea 
                                className="w-full border-0 focus:ring-0 resize-none p-2 text-slate-600 text-lg placeholder:text-slate-400" 
                                rows={2} 
                                placeholder={`What's on your mind, ${userData?.patientName.split(' ')[0]}?`}
                                value={newPostText}
                                onChange={(e) => setNewPostText(e.target.value)}
                            />
                        </div>
                        {mediaPreview && (
                            <div className="mt-4 pl-14 relative rounded-lg overflow-hidden border">
                                {mediaPreview.type === 'image' ? <img src={mediaPreview.url} alt="Preview" className="w-full object-cover max-h-80" /> : <video src={mediaPreview.url} controls className="w-full max-h-80"></video>}
                                <button onClick={() => setMediaPreview(null)} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/80"><CloseIcon className="w-4 h-4" /></button>
                            </div>
                        )}
                        <div className="flex justify-between items-center mt-3 pt-3 border-t ml-14">
                            <div className="flex items-center gap-4">
                                <input type="file" ref={fileInputRef} onChange={handleMediaSelect} className="hidden" />
                                <button onClick={() => triggerFileInput('image/*')} className="flex items-center gap-2 text-slate-500 hover:text-primary font-medium text-sm"><PhotoIcon className="w-5 h-5" /> Photo</button>
                                <button onClick={() => triggerFileInput('video/*')} className="flex items-center gap-2 text-slate-500 hover:text-primary font-medium text-sm"><VideoIcon className="w-5 h-5" /> Video</button>
                            </div>
                            <button onClick={handleCreatePost} disabled={!newPostText.trim() && !mediaPreview} className="px-6 py-2 bg-primary text-white font-semibold rounded-full hover:bg-primary-dark transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed">Post</button>
                        </div>
                    </div>
                    
                    {/* Social Feed */}
                    {posts.map((post) => <PostCard key={post.id} post={post} onAddComment={handleAddComment} userData={userData} isNew={post.timestamp.getTime() > Date.now() - 5000} />)}
                </main>

                <aside className="space-y-6">
                    <MusicCard />
                    <div className="bg-white rounded-2xl shadow-sm p-5 sticky top-[30rem]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-slate-800">Events</h3>
                            <button onClick={() => setCreateEventModalOpen(true)} className="px-4 py-1.5 bg-primary/10 text-primary font-semibold rounded-full text-sm hover:bg-primary/20 transition-colors">Create</button>
                        </div>
                        <div className="space-y-3">
                            {events.map(event => <EventCard key={event.id} event={event} />)}
                        </div>
                    </div>
                </aside>
            </div>
            
            <CreateEventModal 
                isOpen={isCreateEventModalOpen}
                onClose={() => setCreateEventModalOpen(false)}
                onAddEvent={(newEventData) => {
                    const newEvent: CommunityEvent = { ...newEventData, id: `evt${events.length + 1}`, organizer: userData?.patientName || 'A user', location: 'Community Center', going: 1, description: newEventData.description || 'A new community event.' };
                    setEvents(prev => [newEvent, ...prev].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
                    setCreateEventModalOpen(false);
                }}
            />
        </div>
    );
};

export default MusicAndCommunityPage;
