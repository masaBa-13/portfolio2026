'use client';

import { useApp } from '@/contexts/AppContext';
import { timelineData } from '@/lib/timeline-data';

const PHOTO = timelineData
    .flatMap((e) => e.images ?? [])
    .find((image) => image.src === '/images/projects/tabireco/pitch.webp')!;

export default function About() {
    const { t } = useApp();
    const { specs, summary, summaryHighlight, philosophy, philosophyHand } = t.about;
    const [head, tail] = philosophy.split(' × ');
    const [handBefore, handAfter] = head.split(philosophyHand);

    return (
        <section id="about" className="sec">
            <div className="container">
                <div className="sec-grid">
                    <h2 className="sec-h">{t.nav.about}</h2>
                    <div className="sec-body">
                        <p className="about-lead">
                            <span>
                                {handBefore}
                                <span className="hand">{philosophyHand}</span>
                                {handAfter} ×
                            </span>{' '}
                            <span>{tail}</span>
                        </p>
                        <figure className="about-photo">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={PHOTO.src} alt={PHOTO.alt} width={PHOTO.width} height={PHOTO.height} loading="lazy" decoding="async" />
                        </figure>
                        <div className="about-text">
                            {summary.map((text) => {
                                const [before, after] = text.split(summaryHighlight);
                                return (
                                    <p key={text}>
                                        {after === undefined ? text : (
                                            <>
                                                {before}
                                                <strong>{summaryHighlight}</strong>
                                                {after}
                                            </>
                                        )}
                                    </p>
                                );
                            })}
                        </div>
                        <dl className="spec">
                            {specs.map((spec) => (
                                <div key={spec.key}>
                                    <dt>{spec.key}</dt>
                                    <dd>{spec.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </div>
        </section>
    );
}
