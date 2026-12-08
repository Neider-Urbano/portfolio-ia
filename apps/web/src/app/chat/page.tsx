import { SiteHeader } from "@/components/SiteHeader";
import { PublicChatWindow } from "@/components/chat/PublicChatWindow";

export default function ChatPage() {
  return (
    <main className="public-chat-page"><SiteHeader page="chat" /><section className="public-chat-frame"><PublicChatWindow /></section>
    </main>
  );
}
