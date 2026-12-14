'use client';

import { projectsData } from '@/lib/projects-data';
import { timelineData } from '@/lib/timeline-data';

const project = (id: string) => projectsData.find((p) => p.id === id)!;
const event = (id: string) => timelineData.find((e) => e.id === id)!;

const [researchTitle, researchNote] = project('master-study').title.split(' — ');

// 何をしてきた人かを最初に読ませる。文はすべて既存データの語句をそのまま使う
const HIGHLIGHTS = [
    { date: event('hsfc-ambassador').date, title: event('hsfc-ambassador').title, note: event('hsfc-ambassador').tags[1] },
    { date: event('tackmore').date, title: event('tackmore').title, note: project('rememore').title },
    { date: project('maglog').period, title: project('maglog').title, note: '29隻全漁船に100%導入' },
    { date: project('master-study').period, title: researchTitle, note: researchNote },
    { date: event('aotake').date, title: event('aotake').title },
    { date: event('aquarium').date, title: event('aquarium').title, note: '青森市学生ビジネスアイデアコンテスト グランプリ受賞' },
];

function Title({ text }: { text: string }) {
    const [name, kind] = text.split(' — ');
    return (
        <span className="intro-title">
            <span>{name}</span>
            {kind && <> <span>— {kind}</span></>}
        </span>
    );
}

export default function Hero() {
    return (
        <section id="hero" className="intro">
            <div className="container">
                <ul className="intro-work">
                    {HIGHLIGHTS.map((item) => (
                        <li key={item.title}>
                            <span className="intro-date">{item.date}</span>
                            <span>
                                <Title text={item.title} />
                                {item.note && <span className="intro-note">{item.note}</span>}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
