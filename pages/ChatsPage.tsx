
import React, { useState } from 'react';
import { SendIcon } from '../components/icons/Icons';

const contacts = [
    { id: 1, name: 'Dr. Emily Carter', avatar: 'https://i.pravatar.cc/150?u=doctor1', lastMessage: 'See you next week!', online: true },
    { id: 2, name: 'Anna (Caregiver)', avatar: 'https://i.pravatar.cc/150?u=caregiver1', lastMessage: 'I will be there at 10 AM.', online: false },
    { id: 3, name: 'Community Group', avatar: 'https://i.pravatar.cc/150?u=group1', lastMessage: 'Don\'t forget the book club...', online: true },
];

const ChatsPage: React.FC = () => {
    const [activeChat, setActiveChat] = useState(contacts[0]);

    return (
        <div className="animate-fade-in-up h-full flex flex-col">
            <h2 className="text-3xl font-bold text-slate-800">Secure Messaging</h2>
            <p className="text-slate-500 mt-2 mb-6">Chat with your doctor and care team.</p>
            
            <div className="flex-1 bg-white rounded-lg shadow-md flex overflow-hidden">
                {/* Contact List */}
                <div className="w-1/3 border-r border-slate-200">
                    <div className="p-4 border-b border-slate-200">
                        <h3 className="text-lg font-semibold">Contacts</h3>
                    </div>
                    <ul>
                        {contacts.map(contact => (
                            <li 
                                key={contact.id}
                                onClick={() => setActiveChat(contact)}
                                className={`p-4 flex items-center cursor-pointer hover:bg-slate-50 ${activeChat.id === contact.id ? 'bg-primary/10' : ''}`}
                            >
                                <div className="relative">
                                    <img src={contact.avatar} alt={contact.name} className="w-12 h-12 rounded-full" />
                                    {contact.online && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 border-2 border-white"></span>}
                                </div>
                                <div className="ml-4 overflow-hidden">
                                    <p className="font-semibold text-slate-800 truncate">{contact.name}</p>
                                    <p className="text-sm text-slate-500 truncate">{contact.lastMessage}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                {/* Chat Window */}
                <div className="w-2/3 flex flex-col">
                    <div className="p-4 border-b border-slate-200 flex items-center">
                        <img src={activeChat.avatar} alt={activeChat.name} className="w-10 h-10 rounded-full" />
                        <h3 className="text-lg font-semibold ml-4">{activeChat.name}</h3>
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto bg-slate-50">
                        {/* Chat messages would be mapped here */}
                        <div className="text-center text-slate-400 text-sm">
                            Chat history with {activeChat.name} would appear here.
                            <br/>
                            (Feature in development)
                        </div>
                    </div>
                    <div className="p-4 bg-white border-t border-slate-200">
                         <div className="flex items-center bg-slate-100 rounded-lg p-2">
                            <input
                                type="text"
                                placeholder="Type your message..."
                                className="flex-1 bg-transparent px-2 py-1 text-slate-700 focus:outline-none"
                            />
                            <button className="p-2 rounded-full bg-primary text-white hover:bg-primary-dark transition-colors">
                                <SendIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatsPage;
