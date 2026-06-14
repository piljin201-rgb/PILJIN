"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mockBars } from "@/lib/mockData";
import { getMessages, sendMessage, useNickname, useStoreVersion } from "@/lib/store";
import { sendLocalNotification } from "@/lib/notifications";

export default function ChatRoomPage() {
  const params = useParams<{ barId: string }>();
  const bar = mockBars.find((b) => b.id === params.barId);
  if (!bar) notFound();

  useStoreVersion();
  const messages = getMessages(bar.id);
  const [nickname] = useNickname();
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length]);

  const lastMessage = messages[messages.length - 1];
  const lastSeenRef = useRef<string | null>(null);
  useEffect(() => {
    if (!lastMessage) return;
    if (lastSeenRef.current === null) {
      lastSeenRef.current = lastMessage.id;
      return;
    }
    if (lastSeenRef.current !== lastMessage.id && lastMessage.nickname !== nickname && document.hidden) {
      sendLocalNotification(`${bar.name} 채팅방`, `${lastMessage.nickname}: ${lastMessage.content}`);
    }
    lastSeenRef.current = lastMessage.id;
  }, [lastMessage, nickname, bar.name]);

  const onSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(bar.id, nickname, text.trim());
    setText("");
  };

  return (
    <div className="flex h-[100dvh] flex-col bg-neutral-950 text-white">
      <header className="flex items-center gap-3 border-b border-neutral-800 px-4 py-3">
        <Link href="/chat" className="text-neutral-400">←</Link>
        <div>
          <h1 className="text-base font-semibold">{bar.name}</h1>
          <p className="text-xs text-neutral-400">{nickname}으로 참여 중</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3">
        {messages.length === 0 ? (
          <p className="mt-10 text-center text-xs text-neutral-500">
            첫 메시지를 보내 동행을 구해보세요.
          </p>
        ) : (
          <ul className="space-y-2">
            {messages.map((m) => {
              const mine = m.nickname === nickname;
              return (
                <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] ${mine ? "text-right" : ""}`}>
                    {!mine && (
                      <p className="mb-0.5 text-[10px] text-neutral-500">{m.nickname}</p>
                    )}
                    <div
                      className={`inline-block rounded-2xl px-3 py-2 text-sm ${
                        mine
                          ? "bg-amber-400 text-neutral-900"
                          : "bg-neutral-800 text-neutral-100"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <form onSubmit={onSend} className="flex gap-2 border-t border-neutral-800 bg-neutral-950 p-3 pb-20">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="메시지를 입력하세요"
          className="flex-1 rounded-full border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm focus:border-amber-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-neutral-900"
        >
          전송
        </button>
      </form>
    </div>
  );
}
