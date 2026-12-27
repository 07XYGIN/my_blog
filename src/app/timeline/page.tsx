import { NotebookPen, Rocket } from 'lucide-react';
import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteScene } from '@/components/webgl/route-scene';
import { getNowSnapshots } from '@/lib/now';
import { getPosts } from '@/lib/posts';

export const metadata = { title: '构建轨迹' };

export default async function TimelinePage() {
  const posts = await getPosts();
  const events = [
    ...posts.map((post) => ({
      date: post.date,
      title: post.title,
      text: post.description,
      type: `${post.category} · ${post.type}`,
      href: `/blog/${post.slug}`,
      icon: <NotebookPen size={18} />,
    })),
    ...getNowSnapshots().map((snapshot) => ({
      date: snapshot.date,
      title: snapshot.signal,
      text: snapshot.doing,
      type: '近况',
      href: `/now/archive#snapshot-${snapshot.date}`,
      icon: <Rocket size={18} />,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="container section-pad">
      <header className="timeline-hero">
        <div className="timeline-hero__copy">
          <p className="eyebrow">Timeline / Build log</p>
          <h1>构建轨迹</h1>
          <p>把学习、项目和技术栈变化，串成一条可以回看的路径。</p>
        </div>
        <RouteScene className="timeline-hero__scene" variant="timeline" />
      </header>

      <section className="relative mx-auto mt-12 max-w-4xl md:mt-20">
        <div
          aria-hidden
          className="absolute bottom-0 left-[15px] top-0 w-px bg-[var(--outline)] md:left-[139px]"
        />
        <ol className="space-y-8">
          {events.map((event, index) => (
            <li
              className="relative grid gap-4 pl-12 md:grid-cols-[110px_1fr] md:pl-0"
              key={event.href}
            >
              <time className="meta pt-5 text-xs text-[var(--muted)]" dateTime={event.date}>
                {event.date}
              </time>
              <span
                className={`absolute left-0 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--outline)] bg-[var(--surface)] text-[var(--primary)] md:left-[124px] ${index === 0 ? 'ring-4 ring-[var(--primary-soft)]' : ''}`}
              >
                {event.icon}
              </span>
              <Card className="md:ml-10">
                <CardHeader>
                  <span className="tag w-fit">{event.type}</span>
                  <CardTitle className="mt-2 text-xl leading-snug">
                    <h2>
                      <Link className="focus-ring hover:underline" href={event.href}>
                        {event.title}
                      </Link>
                    </h2>
                  </CardTitle>
                  <CardDescription className="text-base leading-7">{event.text}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
