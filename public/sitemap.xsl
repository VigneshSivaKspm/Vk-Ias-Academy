<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet
  version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9"
>
  <xsl:output method="html" version="5.0" encoding="UTF-8" indent="yes" />

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>XML Sitemap Tree View — VK IAS ACADEMY (vkiasacademy.com)</title>
        <style>
          :root {
            --navy: #0B1930;
            --royal: #142C4C;
            --gold: #C6A15B;
            --gold-dark: #9D7938;
            --ivory: #F7F5EF;
            --slate: #F8FAFC;
            --ink: #0F172A;
            --muted: #475569;
            --border: #E2E8F0;
            --xml-tag: #0B1930;
            --xml-attr: #9D7938;
            --xml-val: #15803D;
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background: var(--slate);
            color: var(--ink);
            line-height: 1.55;
          }
          .topbar {
            background: var(--navy);
            color: #ffffff;
            border-bottom: 3px solid var(--gold);
            padding: 28px 20px;
          }
          .container {
            max-width: 1180px;
            margin: 0 auto;
          }
          .brand-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 16px;
          }
          .brand-left {
            display: flex;
            align-items: center;
            gap: 14px;
          }
          .brand-logo {
            width: 52px;
            height: 52px;
            border-radius: 10px;
            background: #ffffff;
            padding: 4px;
            border: 1px solid rgba(198, 161, 91, 0.65);
            object-fit: contain;
          }
          .eyebrow {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: var(--gold);
          }
          h1 {
            margin: 4px 0 0;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: -0.02em;
            color: #ffffff;
          }
          .subtitle {
            margin: 12px 0 0;
            font-size: 14px;
            color: #CBD5E1;
            max-width: 780px;
          }
          .badge-pill {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(198, 161, 91, 0.45);
            color: #F7F5EF;
            border-radius: 8px;
            padding: 8px 14px;
            font-size: 12.5px;
            font-weight: 600;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
            gap: 14px;
            margin: 24px 0;
          }
          .stat-card {
            background: #ffffff;
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 16px 18px;
          }
          .stat-label {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: var(--muted);
          }
          .stat-value {
            margin-top: 6px;
            font-size: 22px;
            font-weight: 700;
            color: var(--navy);
          }
          .panel {
            background: #ffffff;
            border: 1px solid var(--border);
            border-radius: 14px;
            margin-bottom: 24px;
            overflow: hidden;
            box-shadow: 0 4px 20px -6px rgba(11, 25, 48, 0.06);
          }
          .panel-header {
            background: var(--ivory);
            border-bottom: 1px solid var(--border);
            padding: 14px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
          }
          .panel-title {
            font-size: 15px;
            font-weight: 700;
            color: var(--navy);
            margin: 0;
          }
          .panel-note {
            font-size: 12px;
            color: var(--muted);
          }
          /* Visual Directory Tree */
          .dir-tree {
            padding: 18px 22px;
            font-size: 13.5px;
          }
          .branch {
            border-left: 2px solid var(--border);
            margin-left: 10px;
            padding-left: 18px;
            margin-top: 8px;
          }
          details.tree-group {
            margin-bottom: 12px;
          }
          details.tree-group &gt; summary {
            cursor: pointer;
            list-style: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-weight: 700;
            color: var(--navy);
            padding: 6px 10px;
            border-radius: 8px;
            background: var(--slate);
            border: 1px solid var(--border);
          }
          details.tree-group &gt; summary:hover {
            border-color: var(--gold);
          }
          .folder-count {
            font-size: 11px;
            background: var(--navy);
            color: var(--gold);
            padding: 1px 7px;
            border-radius: 999px;
            font-weight: 700;
          }
          .leaf {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 8px;
            padding: 8px 12px;
            margin: 6px 0;
            border-radius: 8px;
            border: 1px solid transparent;
            position: relative;
          }
          .leaf:hover {
            background: var(--slate);
            border-color: var(--border);
          }
          .leaf::before {
            content: "";
            position: absolute;
            left: -18px;
            top: 50%;
            width: 14px;
            height: 1px;
            background: var(--border);
          }
          .leaf a {
            color: var(--royal);
            font-weight: 600;
            text-decoration: none;
            word-break: break-all;
          }
          .leaf a:hover {
            color: var(--gold-dark);
            text-decoration: underline;
          }
          .leaf-meta {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 11.5px;
            color: var(--muted);
          }
          .prio {
            background: var(--ivory);
            border: 1px solid rgba(198, 161, 91, 0.45);
            color: var(--navy);
            font-weight: 700;
            padding: 1px 8px;
            border-radius: 5px;
          }
          /* True Collapsible XML DOM Tree View */
          .xml-tree {
            padding: 18px 22px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 12.5px;
            background: #ffffff;
            overflow-x: auto;
          }
          .xml-node {
            margin-left: 18px;
            border-left: 1px dashed #CBD5E1;
            padding-left: 14px;
          }
          details.xml-url &gt; summary {
            cursor: pointer;
            padding: 3px 6px;
            border-radius: 4px;
            color: var(--xml-tag);
            font-weight: 600;
          }
          details.xml-url &gt; summary:hover {
            background: var(--ivory);
          }
          .tag { color: var(--xml-tag); font-weight: 600; }
          .attr { color: var(--xml-attr); }
          .val { color: var(--xml-val); }
          .xml-link { color: #1D4ED8; text-decoration: none; }
          .xml-link:hover { text-decoration: underline; }
          .footer {
            padding: 12px 20px 36px;
            text-align: center;
            font-size: 12px;
            color: var(--muted);
          }
        </style>
      </head>
      <body>
        <header class="topbar">
          <div class="container">
            <div class="brand-row">
              <div class="brand-left">
                <img class="brand-logo" src="/logo/android-chrome-192x192.png" alt="VK IAS ACADEMY Logo" />
                <div>
                  <div class="eyebrow">Technical SEO · Sitemap Protocol 0.9</div>
                  <h1>VK IAS ACADEMY — XML Sitemap Tree View</h1>
                </div>
              </div>
              <div class="badge-pill">
                <span>Canonical Domain: https://vkiasacademy.com</span>
              </div>
            </div>
            <p class="subtitle">
              Valid XML sitemap formatted with an interactive XSLT tree view for human verification while serving clean Sitemap Protocol 0.9 XML to search engines (Google, Bing). Administrative routes (/admin) and API endpoints (/api/) are excluded via robots.txt.
            </p>
          </div>
        </header>

        <main class="container">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Total Indexed URLs</div>
              <div class="stat-value"><xsl:value-of select="count(sm:urlset/sm:url)" /></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Course Pages</div>
              <div class="stat-value"><xsl:value-of select="count(sm:urlset/sm:url[contains(sm:loc, '/courses')])" /></div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Editorial &amp; Blog</div>
              <div class="stat-value">
                <xsl:value-of select="count(sm:urlset/sm:url[contains(sm:loc, '/current-affairs') or contains(sm:loc, '/blog')])" />
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Robots Policy</div>
              <div class="stat-value"><a href="/robots.txt" style="color: #0B1930; text-decoration: underline; font-size: 16px;">View /robots.txt</a></div>
            </div>
          </div>

          <!-- Section 1: Hierarchical Sitemap Tree -->
          <section class="panel">
            <div class="panel-header">
              <h2 class="panel-title">1. Hierarchical Site Tree</h2>
              <span class="panel-note">Click any branch to expand or collapse URL groups</span>
            </div>
            <div class="dir-tree">
              <details class="tree-group" open="open">
                <summary>
                  <span>https://vkiasacademy.com/</span>
                  <span class="folder-count"><xsl:value-of select="count(sm:urlset/sm:url)" /> URLs</span>
                </summary>

                <div class="branch">
                  <!-- Core & Admissions -->
                  <details class="tree-group" open="open">
                    <summary>
                      <span>/ Core &amp; Admissions</span>
                      <span class="folder-count">
                        <xsl:value-of select="count(sm:urlset/sm:url[not(contains(sm:loc, '/courses')) and not(contains(sm:loc, '/current-affairs')) and not(contains(sm:loc, '/blog')) and not(contains(sm:loc, '/study-materials')) and not(contains(sm:loc, '/previous-year-papers')) and not(contains(sm:loc, '/free-resources')) and not(contains(sm:loc, '-policy')) and not(contains(sm:loc, 'terms-and-conditions'))])" />
                      </span>
                    </summary>
                    <div class="branch">
                      <xsl:for-each select="sm:urlset/sm:url[not(contains(sm:loc, '/courses')) and not(contains(sm:loc, '/current-affairs')) and not(contains(sm:loc, '/blog')) and not(contains(sm:loc, '/study-materials')) and not(contains(sm:loc, '/previous-year-papers')) and not(contains(sm:loc, '/free-resources')) and not(contains(sm:loc, '-policy')) and not(contains(sm:loc, 'terms-and-conditions'))]">
                        <div class="leaf">
                          <a href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                          <span class="leaf-meta">
                            <span><xsl:value-of select="sm:changefreq" /></span>
                            <span class="prio">P <xsl:value-of select="sm:priority" /></span>
                          </span>
                        </div>
                      </xsl:for-each>
                    </div>
                  </details>

                  <!-- Courses Tree -->
                  <details class="tree-group" open="open">
                    <summary>
                      <span>/courses/ Programmes Tree</span>
                      <span class="folder-count"><xsl:value-of select="count(sm:urlset/sm:url[contains(sm:loc, '/courses')])" /></span>
                    </summary>
                    <div class="branch">
                      <xsl:for-each select="sm:urlset/sm:url[contains(sm:loc, '/courses')]">
                        <div class="leaf">
                          <a href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                          <span class="leaf-meta">
                            <xsl:if test="sm:lastmod"><span>Updated <xsl:value-of select="sm:lastmod" /></span></xsl:if>
                            <span><xsl:value-of select="sm:changefreq" /></span>
                            <span class="prio">P <xsl:value-of select="sm:priority" /></span>
                          </span>
                        </div>
                      </xsl:for-each>
                    </div>
                  </details>

                  <!-- Current Affairs & Blog Tree -->
                  <details class="tree-group" open="open">
                    <summary>
                      <span>/current-affairs/ &amp; /blog/ Editorial Tree</span>
                      <span class="folder-count"><xsl:value-of select="count(sm:urlset/sm:url[contains(sm:loc, '/current-affairs') or contains(sm:loc, '/blog')])" /></span>
                    </summary>
                    <div class="branch">
                      <xsl:for-each select="sm:urlset/sm:url[contains(sm:loc, '/current-affairs') or contains(sm:loc, '/blog')]">
                        <div class="leaf">
                          <a href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                          <span class="leaf-meta">
                            <xsl:if test="sm:lastmod"><span><xsl:value-of select="sm:lastmod" /></span></xsl:if>
                            <span class="prio">P <xsl:value-of select="sm:priority" /></span>
                          </span>
                        </div>
                      </xsl:for-each>
                    </div>
                  </details>

                  <!-- Study Resources Tree -->
                  <details class="tree-group" open="open">
                    <summary>
                      <span>/ Academic Resources &amp; Policies</span>
                      <span class="folder-count">
                        <xsl:value-of select="count(sm:urlset/sm:url[contains(sm:loc, '/study-materials') or contains(sm:loc, '/previous-year-papers') or contains(sm:loc, '/free-resources') or contains(sm:loc, '-policy') or contains(sm:loc, 'terms-and-conditions')])" />
                      </span>
                    </summary>
                    <div class="branch">
                      <xsl:for-each select="sm:urlset/sm:url[contains(sm:loc, '/study-materials') or contains(sm:loc, '/previous-year-papers') or contains(sm:loc, '/free-resources') or contains(sm:loc, '-policy') or contains(sm:loc, 'terms-and-conditions')]">
                        <div class="leaf">
                          <a href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                          <span class="leaf-meta">
                            <span><xsl:value-of select="sm:changefreq" /></span>
                            <span class="prio">P <xsl:value-of select="sm:priority" /></span>
                          </span>
                        </div>
                      </xsl:for-each>
                    </div>
                  </details>
                </div>
              </details>
            </div>
          </section>

          <!-- Section 2: Collapsible XML DOM Tree View -->
          <section class="panel">
            <div class="panel-header">
              <h2 class="panel-title">2. Collapsible XML Tree View (&lt;urlset&gt;)</h2>
              <span class="panel-note">Direct representation of Sitemap XML nodes</span>
            </div>
            <div class="xml-tree">
              <div>
                <span class="tag">&lt;?xml</span> <span class="attr">version</span>=<span class="val">"1.0"</span> <span class="attr">encoding</span>=<span class="val">"UTF-8"</span><span class="tag">?&gt;</span>
              </div>
              <div>
                <span class="tag">&lt;urlset</span> <span class="attr">xmlns</span>=<span class="val">"http://www.sitemaps.org/schemas/sitemap/0.9"</span><span class="tag">&gt;</span>
              </div>
              <div class="xml-node">
                <xsl:for-each select="sm:urlset/sm:url">
                  <details class="xml-url" open="open">
                    <summary>
                      <span class="tag">&lt;url&gt;</span>
                      <span style="color: #64748B; font-weight: 400; margin-left: 8px;">
                        <xsl:value-of select="sm:loc" />
                      </span>
                    </summary>
                    <div class="xml-node">
                      <div>
                        <span class="tag">&lt;loc&gt;</span>
                        <a class="xml-link" href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                        <span class="tag">&lt;/loc&gt;</span>
                      </div>
                      <xsl:if test="sm:lastmod">
                        <div>
                          <span class="tag">&lt;lastmod&gt;</span>
                          <xsl:value-of select="sm:lastmod" />
                          <span class="tag">&lt;/lastmod&gt;</span>
                        </div>
                      </xsl:if>
                      <div>
                        <span class="tag">&lt;changefreq&gt;</span>
                        <xsl:value-of select="sm:changefreq" />
                        <span class="tag">&lt;/changefreq&gt;</span>
                      </div>
                      <div>
                        <span class="tag">&lt;priority&gt;</span>
                        <xsl:value-of select="sm:priority" />
                        <span class="tag">&lt;/priority&gt;</span>
                      </div>
                    </div>
                    <div class="tag">&lt;/url&gt;</div>
                  </details>
                </xsl:for-each>
              </div>
              <div class="tag">&lt;/urlset&gt;</div>
            </div>
          </section>
        </main>

        <footer class="footer">
          VK IAS ACADEMY · https://vkiasacademy.com · Return to <a href="/" style="color: #0B1930; font-weight: 600;">Homepage</a>
        </footer>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
