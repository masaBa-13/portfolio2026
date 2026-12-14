'use client';

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import './chat.css';

const CHAT_URL =
    process.env.NEXT_PUBLIC_CHAT_URL ??
    "https://portfolio-chat-903155828357.asia-northeast1.run.app/chat";
const MAX_CHARS = 400;
const EXAMPLES = ['TackMore はいつ設立しましたか？', 'TABIRECO はどんなプロダクト？', '得意な技術は何ですか？'];

type Message = { role: 'user' | 'model'; text: string };

export default function ChatWidget() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const logRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    }, [messages, loading, error]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    if (!CHAT_URL) return null;

    async function send(text: string) {
        const q = text.trim().slice(0, MAX_CHARS);
        if (!q || loading) return;
        const next: Message[] = [...messages, { role: 'user', text: q }];
        setMessages(next);
        setInput('');
        setError('');
        setLoading(true);
        try {
            // 予算の上限で止めたときの 403 は CORS のヘッダーが付かず読めないので、失敗はすべて同じ案内にする
            const res = await fetch(CHAT_URL!, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: next }),
            });
            if (!res.ok) throw new Error();
            const data = await res.json();
            setMessages([...next, { role: 'model', text: data.reply }]);
        } catch {
            setError('今はご利用いただけません。連絡先からお問い合わせください。');
        } finally {
            setLoading(false);
        }
    }

    function onSubmit(e: FormEvent) {
        e.preventDefault();
        send(input);
    }

    function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send(input);
        }
        if (e.key === 'Escape') setOpen(false);
    }

    if (!open) {
        return (
            <button type="button" className="chat-open" onClick={() => setOpen(true)} aria-haspopup="dialog">
                AI に質問する
            </button>
        );
    }

    return (
        <div className="chat" role="dialog" aria-label="祐川さんについて AI に質問する">
            <div className="chat-head">
                <span>祐川さんについて質問する</span>
                <button type="button" onClick={() => setOpen(false)}>閉じる</button>
            </div>

            <div className="chat-log" ref={logRef} aria-live="polite">
                {messages.length === 0 && (
                    <div className="chat-intro">
                        <p>このサイトに載っている経歴・プロジェクト・スキルについて、AI がお答えします。</p>
                        <ul>
                            {EXAMPLES.map((q) => (
                                <li key={q}>
                                    <button type="button" onClick={() => send(q)}>{q}</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {messages.map((m, i) =>
                    m.role === 'user' ? (
                        <p key={i} className="chat-q">{m.text}</p>
                    ) : (
                        <div key={i} className="chat-a">
                            <p>{m.text}</p>
                            <small>AI の回答です。正確な情報は各ページでご確認ください。</small>
                        </div>
                    ),
                )}
                {loading && <p className="chat-wait">考えています…</p>}
                {error && <p className="chat-error">{error}</p>}
            </div>

            <form className="chat-form" onSubmit={onSubmit}>
                <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onKeyDown}
                    maxLength={MAX_CHARS}
                    rows={2}
                    placeholder="質問を入力"
                    aria-label="質問"
                />
                <button type="submit" disabled={loading || !input.trim()}>送信</button>
            </form>
        </div>
    );
}
