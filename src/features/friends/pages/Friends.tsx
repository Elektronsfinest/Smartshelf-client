import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

interface UserProfile {
  id: number;
  nickname: string;
  email: string;
  friend_code: string;
}

interface FriendInfo {
  id: number;
  nickname: string;
  friend_code: string;
  last_seen: string | null;
  status: string;
  request_id: number;
  direction: 'sent' | 'received';
}

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  timestamp: string;
}

interface GroupInfo {
  id: number;
  name: string;
  created_at: string;
  members: { id: number; nickname: string }[];
}

interface GroupMessage {
  id: number;
  group_id: number;
  sender_id: number;
  sender_nickname: string;
  content: string;
  timestamp: string;
}

export default function Friends() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<FriendInfo[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<FriendInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [groups, setGroups] = useState<GroupInfo[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupInfo | null>(null);
  const [groupMessages, setGroupMessages] = useState<GroupMessage[]>([]);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedFriendIds, setSelectedFriendIds] = useState<number[]>([]);

  const [newMessage, setNewMessage] = useState("");
  const [addFriendInput, setAddFriendInput] = useState("");
  const [requestStatus, setRequestStatus] = useState<{message: string, isError: boolean} | null>(null);
  const [loading, setLoading] = useState(true);
  
  const token = localStorage.getItem('token');
  const navigate = useNavigate();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const fetchProfileAndFriends = async () => {
    try {
      const pRes = await fetch(`${import.meta.env.VITE_API_URL}/users/me/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (pRes.ok) {
        setProfile(await pRes.json());
      } else {
        navigate('/login');
        return;
      }

      const fRes = await fetch(`${import.meta.env.VITE_API_URL}/friends/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (fRes.ok) {
        setFriends(await fRes.json());
      }
      
      const gRes = await fetch(`${import.meta.env.VITE_API_URL}/groups/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (gRes.ok) {
        setGroups(await gRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchProfileAndFriends();
  }, [token, navigate]);

  useEffect(() => {
    if (!selectedFriend && !selectedGroup) return;
    let interval: ReturnType<typeof setInterval>;
    
    const fetchMessages = async () => {
      try {
        if (selectedFriend) {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/messages/${selectedFriend.id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              setMessages(await res.json());
              if (chatContainerRef.current) {
                chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
              }
            }
        } else if (selectedGroup) {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/groups/${selectedGroup.id}/messages`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              setGroupMessages(await res.json());
              if (chatContainerRef.current) {
                chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
              }
            }
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchMessages();
    interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [selectedFriend, selectedGroup, token]);

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFriendInput.trim()) return;
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/friends/request`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ target: addFriendInput.trim() })
        });
        if (res.ok) {
            setRequestStatus({ message: t('friends.friend_request_sent'), isError: false });
            setAddFriendInput("");
            fetchProfileAndFriends();
        } else {
            const data = await res.json();
            setRequestStatus({ message: data.detail || t('friends.failed_to_send'), isError: true });
        }
    } catch (e) {
        setRequestStatus({ message: t('friends.error_sending'), isError: true });
    }
    setTimeout(() => setRequestStatus(null), 4000);
  };

  const handleAcceptRequest = async (requestId: number) => {
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/friends/accept/${requestId}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            fetchProfileAndFriends();
        }
    } catch(e) {
        console.error(e);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newGroupName.trim() || selectedFriendIds.length === 0) return;
      try {
          const res = await fetch(`${import.meta.env.VITE_API_URL}/groups/`, {
              method: 'POST',
              headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify({ name: newGroupName.trim(), friend_ids: selectedFriendIds })
          });
          if (res.ok) {
              setNewGroupName("");
              setSelectedFriendIds([]);
              setIsCreatingGroup(false);
              fetchProfileAndFriends();
          }
      } catch(e) {
          console.error(e);
      }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim() || (!selectedFriend && !selectedGroup)) return;
      try {
        if (selectedFriend) {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/messages/${selectedFriend.id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content: newMessage.trim() })
            });
            if (res.ok) {
                setNewMessage("");
                const msgRes = await fetch(`${import.meta.env.VITE_API_URL}/messages/${selectedFriend.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (msgRes.ok) {
                    setMessages(await msgRes.json());
                    if (chatContainerRef.current) {
                       chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
                    }
                }
            }
        } else if (selectedGroup) {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/groups/${selectedGroup.id}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content: newMessage.trim() })
            });
            if (res.ok) {
                setNewMessage("");
                const msgRes = await fetch(`${import.meta.env.VITE_API_URL}/groups/${selectedGroup.id}/messages`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (msgRes.ok) {
                    setGroupMessages(await msgRes.json());
                    if (chatContainerRef.current) {
                       chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
                    }
                }
            }
        }
      } catch(e) {
          console.error(e);
      }
  };

  if (loading) return <div className="p-12 text-center text-secondary">{t('friends.loading')}</div>;

  const acceptedFriends = friends.filter(f => f.status === 'accepted');
  const pendingReceived = friends.filter(f => f.status === 'pending' && f.direction === 'received');
  const pendingSent = friends.filter(f => f.status === 'pending' && f.direction === 'sent');

  return (
    <div className="max-w-screen-2xl mx-auto px-6 md:px-12 py-8 min-h-[calc(100vh-120px)] flex flex-col md:flex-row gap-8 bg-surface text-on-surface">
      {/* Sidebar: Friends List & Requests */}
      <div className="w-full md:w-1/3 flex flex-col gap-6">
        <div className="bg-surface-container-low p-6 rounded-xl shadow-sm border border-outline-variant/30">
           <h2 className="serif text-2xl font-light mb-2">{t('friends.my_profile')}</h2>
           <p className="text-secondary font-body mb-4">{t('friends.private_code')}</p>
           <div className="bg-surface-container-highest font-mono p-3 rounded text-center text-xl tracking-widest font-bold text-primary selection:bg-primary selection:text-white">
               {profile?.friend_code}
           </div>
        </div>

        <div className="bg-surface-container-low p-6 rounded-xl shadow-sm border border-outline-variant/30">
           <h2 className="serif text-xl font-light mb-4 text-primary">{t('friends.add_friend')}</h2>
           <form onSubmit={handleAddFriend} className="flex gap-2">
               <input 
                   type="text" 
                   value={addFriendInput}
                   onChange={e => setAddFriendInput(e.target.value)}
                   placeholder={t('friends.username_or_code')}
                   className="flex-1 bg-surface-container border border-outline-variant rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
               />
               <button type="submit" className="bg-primary text-on-primary px-4 py-2 rounded-md font-bold text-sm hover:opacity-90 transition-opacity">
                   {t('friends.send')}
               </button>
           </form>
           {requestStatus && (
               <p className={`mt-2 text-sm font-semibold transition-opacity duration-300 ${requestStatus.isError ? 'text-red-500' : 'text-green-600'}`}>
                   {requestStatus.message}
               </p>
           )}
           {pendingSent.length > 0 && (
               <div className="mt-4">
                   <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-2">{t('friends.pending_sent')} ({pendingSent.length})</p>
                   {pendingSent.map(f => (
                       <div key={f.id} className="text-sm text-outline-variant italic">
                           • {f.nickname}
                       </div>
                   ))}
               </div>
           )}
        </div>

        <div className="flex-1 overflow-y-auto bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30">
           <h2 className="serif text-2xl font-light mb-6">{t('friends.friends_title')}</h2>
           
           {pendingReceived.length > 0 && (
               <div className="mb-6">
                   <p className="text-xs font-bold text-primary uppercase tracking-wider mb-3">{t('friends.requests')} ({pendingReceived.length})</p>
                   {pendingReceived.map(f => (
                       <div key={f.request_id} className="flex items-center justify-between bg-surface-container-low p-3 rounded-md mb-2">
                           <span className="font-bold">{f.nickname}</span>
                           <button onClick={() => handleAcceptRequest(f.request_id)} className="text-xs bg-primary text-white px-3 py-1.5 rounded font-bold hover:scale-105 active:scale-95 transition-transform">
                               {t('friends.accept')}
                           </button>
                       </div>
                   ))}
               </div>
           )}

           <div>
              <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-3">{t('friends.all_friends')} ({acceptedFriends.length})</p>
              {acceptedFriends.length === 0 ? (
                  <p className="text-xs text-secondary italic">{t('friends.no_friends')}</p>
              ) : (
                  <div className="flex flex-col gap-2">
                     {acceptedFriends.map(f => (
                        <button 
                            key={f.id} 
                            onClick={() => { setSelectedFriend(f); setSelectedGroup(null); }}
                            className={`flex items-center p-3 rounded-md text-left transition-colors ${selectedFriend?.id === f.id ? 'bg-primary-container text-on-primary-container' : 'hover:bg-surface-container'}`}
                        >
                            <div className="relative mr-3">
                                <div className="w-10 h-10 bg-surface-container-highest rounded-full flex items-center justify-center text-xl font-bold font-serif text-primary">
                                    {f.nickname[0].toUpperCase()}
                                </div>
                                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-surface rounded-full"></span>
                            </div>
                            <div>
                                <p className="font-bold">{f.nickname}</p>
                                <p className="text-xs opacity-70 italic truncate max-w-[120px]">{t('friends.active_recently')}</p>
                            </div>
                        </button>
                     ))}
                  </div>
              )}
           </div>

           <div className="mt-8">
               <div className="flex justify-between items-center mb-3">
                   <p className="text-xs font-bold text-secondary uppercase tracking-wider">{t('friends.groups')} ({groups.length})</p>
                   <button onClick={() => setIsCreatingGroup(!isCreatingGroup)} className="text-secondary hover:text-primary transition-colors flex items-center gap-1 text-sm bg-surface-container px-2 py-1 rounded">
                       <span className="material-symbols-outlined text-sm">add</span> {t('friends.new_group')}
                   </button>
               </div>
               
               {isCreatingGroup && (
                   <div className="bg-surface-container p-4 rounded-xl mb-4 border border-outline-variant/30 shadow-sm transition-all">
                       <h3 className="text-sm font-bold mb-3 text-primary">{t('friends.create_new_group')}</h3>
                       <form onSubmit={handleCreateGroup}>
                           <input 
                               type="text" 
                               value={newGroupName} 
                               onChange={e => setNewGroupName(e.target.value)} 
                               placeholder={t('friends.group_name')}
                               className="w-full bg-surface-container-highest border border-outline-variant rounded-md px-3 py-2 mb-3 text-sm focus:outline-none focus:border-primary"
                           />
                           <p className="text-xs text-secondary font-bold mb-2">{t('friends.select_members')}</p>
                           <div className="max-h-32 overflow-y-auto mb-4 flex flex-col gap-2 custom-scrollbar bg-surface-container-lowest p-2 rounded border border-outline-variant/20">
                               {acceptedFriends.length === 0 && <p className="text-xs text-secondary italic">{t('friends.need_friends_for_group')}</p>}
                               {acceptedFriends.map(f => (
                                   <label key={f.id} className="flex items-center gap-3 text-sm p-1 hover:bg-surface-container rounded cursor-pointer transition-colors">
                                       <input 
                                           type="checkbox" 
                                           checked={selectedFriendIds.includes(f.id)}
                                           onChange={(e) => {
                                               if (e.target.checked) setSelectedFriendIds([...selectedFriendIds, f.id]);
                                               else setSelectedFriendIds(selectedFriendIds.filter(id => id !== f.id));
                                           }}
                                           className="accent-primary w-4 h-4 cursor-pointer"
                                       />
                                       {f.nickname}
                                   </label>
                               ))}
                           </div>
                           <button type="submit" disabled={!newGroupName.trim() || selectedFriendIds.length === 0} className="w-full bg-primary text-on-primary py-2 rounded-md text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-opacity">
                               {t('friends.create_group')}
                           </button>
                       </form>
                   </div>
               )}

               {groups.length === 0 && !isCreatingGroup ? (
                   <p className="text-xs text-secondary italic">{t('friends.no_groups')}</p>
               ) : (
                   <div className="flex flex-col gap-2">
                       {groups.map(g => (
                           <button 
                               key={g.id} 
                               onClick={() => { setSelectedGroup(g); setSelectedFriend(null); }}
                               className={`flex items-center p-3 rounded-md text-left transition-colors ${selectedGroup?.id === g.id ? 'bg-primary-container text-on-primary-container' : 'hover:bg-surface-container'}`}
                           >
                                <div className="relative mr-3">
                                    <div className="w-10 h-10 bg-surface-container-highest rounded-full flex items-center justify-center text-xl font-bold font-serif text-primary">
                                        <span className="material-symbols-outlined text-xl">group</span>
                                    </div>
                                </div>
                                <div className="overflow-hidden">
                                    <p className="font-bold truncate">{g.name}</p>
                                    <p className="text-xs opacity-70 italic truncate max-w-[120px]">{g.members.map(m=>m.nickname).join(', ')}</p>
                                </div>
                           </button>
                       ))}
                   </div>
               )}
           </div>

        </div>
      </div>

      {/* Main Area: Chat & Profile */}
      <div className="flex-1 bg-surface-container-lowest rounded-xl border border-outline-variant/30 flex flex-col overflow-hidden">
         {(selectedFriend || selectedGroup) ? (
             <>
                 {/* Chat Header */}
                 <div className="bg-surface-container-low px-6 py-4 border-b border-outline-variant/30 flex justify-between items-center z-10">
                    <div className="flex items-center">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold font-serif mr-4">
                             {selectedFriend ? selectedFriend.nickname[0].toUpperCase() : <span className="material-symbols-outlined">group</span>}
                        </div>
                        <div>
                            <h3 className="serif text-2xl font-light">{selectedFriend ? selectedFriend.nickname : selectedGroup?.name}</h3>
                            <p className="text-sm text-secondary font-mono truncate max-w-sm">
                                {selectedFriend ? `#${selectedFriend.friend_code}` : `${selectedGroup?.members.map(m => m.nickname).join(', ')}`}
                            </p>
                        </div>
                    </div>
                 </div>

                 {/* Messages List */}
                 <div ref={chatContainerRef} className="flex-1 p-6 overflow-y-auto w-full custom-scrollbar flex flex-col gap-4">
                     {selectedFriend && messages.length === 0 ? (
                         <div className="flex-1 flex items-center justify-center text-secondary italic">
                             {t('friends.wave_hello', { name: selectedFriend.nickname })}
                         </div>
                     ) : selectedGroup && groupMessages.length === 0 ? (
                         <div className="flex-1 flex items-center justify-center text-secondary italic">
                             {t('friends.start_conversation', { name: selectedGroup.name })}
                         </div>
                     ) : selectedFriend ? (
                         messages.map(msg => {
                             const isMe = msg.sender_id === profile?.id;
                             return (
                                 <div key={msg.id} className={`max-w-[75%] rounded-2xl p-4 ${isMe ? 'bg-primary text-on-primary self-end' : 'bg-surface-container-high text-on-surface self-start'}`}>
                                     <p className="text-[15px] font-body leading-relaxed">{msg.content}</p>
                                     <p className={`text-[10px] mt-1 text-right opacity-70 ${isMe ? 'text-on-primary' : 'text-secondary'}`}>
                                         {new Date(msg.timestamp + 'Z').toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                     </p>
                                 </div>
                             );
                         })
                     ) : (
                         groupMessages.map(msg => {
                             const isMe = msg.sender_id === profile?.id;
                             return (
                                 <div key={msg.id} className={`max-w-[75%] rounded-2xl p-4 ${isMe ? 'bg-primary text-on-primary self-end' : 'bg-surface-container-high text-on-surface self-start'}`}>
                                     {!isMe && <p className="text-[11px] font-bold text-primary mb-1">{msg.sender_nickname}</p>}
                                     <p className="text-[15px] font-body leading-relaxed">{msg.content}</p>
                                     <p className={`text-[10px] mt-1 text-right opacity-70 ${isMe ? 'text-on-primary' : 'text-secondary'}`}>
                                         {new Date(msg.timestamp + 'Z').toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                     </p>
                                 </div>
                             );
                         })
                     )}
                 </div>

                 {/* Message Input */}
                 <div className="p-4 bg-surface-container-low border-t border-outline-variant/30">
                     <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                         <input 
                             type="text"
                             value={newMessage}
                             onChange={e => setNewMessage(e.target.value)}
                             placeholder={t('friends.message_placeholder', { name: selectedFriend ? selectedFriend.nickname : selectedGroup?.name })}
                             className="flex-1 bg-surface-container rounded-full px-6 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-body"
                         />
                         <button type="submit" className="bg-primary text-on-primary w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform" disabled={!newMessage.trim()}>
                             <span className="material-symbols-outlined text-lg">send</span>
                         </button>
                     </form>
                 </div>
             </>
         ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-secondary p-12 text-center">
                 <span className="material-symbols-outlined text-6xl text-outline-variant mb-4">forum</span>
                 <p className="serif text-2xl font-light text-on-surface mb-2">{t('friends.your_conversations')}</p>
                 <p className="font-body max-w-sm">{t('friends.select_to_start')}</p>
             </div>
         )}
      </div>
    </div>
  );
}
