import { PlusCircle, MessageCircle, Trash2, Edit2 } from 'lucide-react';
import { useTravel } from '../travel/TravelContext';

interface SidebarProps {
  conversations: Array<{ id: string; title: string }>;
  currentConversationId: string | null;
  handleNewChat: () => void;
  setCurrentConversationId: (id: string) => void;
  handleDeleteChat: (id: string) => void;
  editingChatId: string | null;
  setEditingChatId: (id: string | null) => void;
  editingTitle: string;
  setEditingTitle: (title: string) => void;
  handleUpdateChatTitle: (id: string, title: string) => void;
}

export const Sidebar = ({ 
  conversations, 
  currentConversationId, 
  handleNewChat, 
  setCurrentConversationId, 
  handleDeleteChat, 
  editingChatId, 
  setEditingChatId, 
  editingTitle, 
  setEditingTitle, 
  handleUpdateChatTitle 
}: SidebarProps) => {
  const { t } = useTravel();
  return (
  <div className="flex-col hidden w-64 border-r md:flex shrink-0 bg-cream/70 border-sand/70">
    <div className="p-4 border-b border-sand/70">
      <button
        onClick={handleNewChat}
        className="w-full btn-primary"
      >
        <PlusCircle className="w-4 h-4" />
        {t.newChat}
      </button>
    </div>

    {/* Chat List */}
    <p className="px-4 pt-4 pb-2 field-label">{t.conversations}</p>
    <div className="flex-1 px-2 pb-2 overflow-y-auto">
      {conversations.map((chat) => (
        <div
          key={chat.id}
          className={`group flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition hover:bg-white ${
            chat.id === currentConversationId ? 'bg-white shadow-soft' : ''
          }`}
          onClick={() => setCurrentConversationId(chat.id)}
        >
          <MessageCircle className="w-4 h-4 shrink-0 text-moss" />
          {editingChatId === chat.id ? (
            <input
              type="text"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onFocus={(e) => e.target.select()}
              onBlur={() => {
                if (editingTitle.trim()) {
                  handleUpdateChatTitle(chat.id, editingTitle)
                }
                setEditingChatId(null)
                setEditingTitle('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && editingTitle.trim()) {
                  handleUpdateChatTitle(chat.id, editingTitle)
                } else if (e.key === 'Escape') {
                  setEditingChatId(null)
                  setEditingTitle('')
                }
              }}
              className="flex-1 min-w-0 text-sm bg-transparent text-forest focus:outline-none"
              autoFocus
            />
          ) : (
            <span className="flex-1 text-sm truncate text-ink">
              {chat.title}
            </span>
          )}
          <div className="items-center hidden gap-1 group-hover:flex">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setEditingChatId(chat.id)
                setEditingTitle(chat.title)
              }}
              className="p-1 text-muted hover:text-forest"
            >
              <Edit2 className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleDeleteChat(chat.id)
              }}
              className="p-1 text-muted hover:text-red-700"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);
};
