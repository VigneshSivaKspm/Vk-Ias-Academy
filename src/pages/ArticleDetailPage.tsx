import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Check, Clock, Printer, Share2, ShieldAlert } from 'lucide-react';
import type { Article } from '@shared/types';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { fetchArticleDetail } from '@/lib/apiClient';

export function ArticleDetailPage({ kind }: { kind: 'current-affairs' | 'blog' }) {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loadedSlug, setLoadedSlug] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  const loading = loadedSlug !== slug;

  useEffect(() => {
    let active = true;
    fetchArticleDetail(slug || '')
      .then((json) => {
        if (active) {
          setArticle(json?.article ?? null);
          setRelated(json?.related ?? []);
        }
      })
      .catch(() => {
        if (active) setArticle(null);
      })
      .finally(() => {
        if (active) setLoadedSlug(slug);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const parsedBlocks = useMemo(() => {
    if (!article) return [];
    return article.contentMarkdown.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('## ')) {
        const heading = trimmed.slice(3);
        const id = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return { type: 'h2' as const, text: heading, id, key: idx };
      }
      if (trimmed.startsWith('### ')) {
        const heading = trimmed.slice(4);
        const id = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return { type: 'h3' as const, text: heading, id, key: idx };
      }
      if (trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
        return { type: 'li' as const, text: trimmed.replace(/^(-|\d+\.)\s+/, ''), key: idx };
      }
      if (trimmed === '') return { type: 'spacer' as const, text: '', key: idx };
      return { type: 'p' as const, text: trimmed, key: idx };
    });
  }, [article]);

  const toc = parsedBlocks.filter((b) => b.type === 'h2' || b.type === 'h3');
  const basePath = kind === 'blog' ? '/blog' : '/current-affairs';
  const parentTitle = kind === 'blog' ? 'Strategy Blog' : 'Current Affairs';

  if (loading) {
    return (
      <MainLayout>
        <div className="container-academy py-20 max-w-4xl space-y-4">
          <div className="h-10 w-3/4 animate-pulse rounded bg-[#F8FAFC]" />
          <div className="h-64 w-full animate-pulse rounded-xl bg-[#F8FAFC]" />
        </div>
      </MainLayout>
    );
  }

  if (!article) {
    return (
      <MainLayout>
        <PageMeta title="Article Not Found | VK IAS ACADEMY" description="Article unavailable" noIndex />
        <div className="container-academy py-24 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#0B1930]">Article Not Found</h1>
          <Link to={basePath} className="inline-block rounded-lg bg-[#0B1930] px-5 py-2.5 text-sm font-semibold text-white">
            Back to {parentTitle}
          </Link>
        </div>
      </MainLayout>
    );
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <MainLayout>
      <PageMeta
        title={`${article.title} | VK IAS ACADEMY`}
        description={article.summary}
        canonicalPath={`${basePath}/${article.slug}`}
        ogType="article"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: parentTitle, path: basePath },
          { name: article.title, path: `${basePath}/${article.slug}` },
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          datePublished: article.publishedDate,
          dateModified: article.updatedDate,
          description: article.summary,
          mainEntityOfPage: `https://vkiasacademy.com${basePath}/${article.slug}`,
          publisher: {
            '@type': 'EducationalOrganization',
            name: 'VK IAS ACADEMY',
            url: 'https://vkiasacademy.com/',
          },
        }}
      />

      <article className="bg-white py-10 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: parentTitle, to: basePath },
              { label: article.title },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Article Main Column */}
            <div className="lg:col-span-8 space-y-6">
              <header className="space-y-4 border-b border-[#E2E8F0] pb-6">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <span className="rounded bg-[#0B1930] px-2.5 py-1 text-white">{article.category}</span>
                  <span className="inline-flex items-center gap-1 text-[#475569]">
                    <Calendar className="h-3.5 w-3.5 text-[#9D7938]" /> Published {article.publishedDate}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#475569]">
                    <Clock className="h-3.5 w-3.5 text-[#9D7938]" /> {article.readingTimeMinutes} min read
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0B1930] leading-tight">
                  {article.title}
                </h1>
                <p className="text-base sm:text-lg text-[#475569] leading-relaxed">{article.summary}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 no-print">
                  {article.authorName && (
                    <span className="text-xs font-medium text-[#64748B]">
                      Editorial Desk: <strong className="text-[#0B1930]">{article.authorName}</strong>
                    </span>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#0B1930] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" /> Print
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShare()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#0B1930] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Share2 className="h-3.5 w-3.5" />}
                      {copied ? 'Link Copied' : 'Share'}
                    </button>
                  </div>
                </div>
              </header>

              {article.officialReferenceNote && (
                <div className="rounded-xl border border-[#C6A15B]/45 bg-[#F7F5EF] p-4 flex items-start gap-3 text-xs leading-relaxed text-[#142C4C]">
                  <ShieldAlert className="h-4.5 w-4.5 text-[#9D7938] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#0B1930]">
                      Source Distinction &amp; Academic Context
                    </strong>
                    {article.officialReferenceNote}
                  </div>
                </div>
              )}

              <div className="aspect-[16/9] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#142C4C]">
                <img
                  src={article.featuredImage}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Structured Content */}
              <div className="space-y-4 text-[15.5px] leading-relaxed text-[#1E293B]">
                {parsedBlocks.map((block) => {
                  if (block.type === 'h2') {
                    return (
                      <h2
                        key={block.key}
                        id={block.id}
                        className="pt-4 text-xl sm:text-2xl font-bold text-[#0B1930] scroll-mt-28"
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'h3') {
                    return (
                      <h3
                        key={block.key}
                        id={block.id}
                        className="pt-2 text-lg font-bold text-[#142C4C] scroll-mt-28"
                      >
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.type === 'li') {
                    return (
                      <div key={block.key} className="flex items-start gap-2.5 pl-2">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#C6A15B] shrink-0" />
                        <span>{block.text.replace(/\*\*/g, '')}</span>
                      </div>
                    );
                  }
                  if (block.type === 'spacer') return null;
                  return <p key={block.key}>{block.text.replace(/\*\*/g, '')}</p>;
                })}
              </div>

              {article.sourceAttribution && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-xs text-[#475569]">
                  <strong className="block text-[#0B1930] uppercase tracking-wider mb-1">
                    Primary Sources &amp; References
                  </strong>
                  {article.sourceAttribution}
                </div>
              )}
            </div>

            {/* Sidebar: TOC + Related */}
            <aside className="lg:col-span-4 space-y-6 no-print">
              {toc.length > 0 && (
                <div className="sticky top-28 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    Table of Contents
                  </div>
                  <ul className="space-y-2 text-sm">
                    {toc.map((item) => (
                      <li key={item.key} className={item.type === 'h3' ? 'pl-3 text-xs' : 'font-medium'}>
                        <a
                          href={`#${item.id}`}
                          className="text-[#334155] hover:text-[#0B1930] hover:underline"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {related.length > 0 && (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0B1930]">
                    Related Briefs
                  </div>
                  <div className="space-y-3 divide-y divide-[#E2E8F0]">
                    {related.map((r) => (
                      <div key={r.id} className="pt-3 first:pt-0">
                        <div className="text-[11px] font-semibold text-[#9D7938]">{r.category}</div>
                        <Link
                          to={`${basePath}/${r.slug}`}
                          className="text-sm font-bold text-[#0B1930] hover:underline"
                        >
                          {r.title}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </article>
    </MainLayout>
  );
}
