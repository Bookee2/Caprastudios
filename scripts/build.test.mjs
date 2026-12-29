import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, access, mkdir, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build, normalizeURL, defaultURL, publicPages, redirects } from './build.mjs';
import { checkSEO } from './seo.mjs';

test('SEO standard rejects a page missing its basics', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'capra-seo-'));
  try {
    await writeFile(path.join(dir, 'bare.html'), '<!doctype html><html lang="en"><head><title>Hi</title></head><body><h1>Hi</h1><img src="x.png"></body></html>');
    await assert.rejects(checkSEO(dir, 'https://example.com/', ['bare.html']), error => ['title should be', 'description should be', 'canonical should be', 'missing og:image', 'twitter:card', 'apple-touch-icon', 'image without alt', 'missing structured data'].every(part => error.message.includes(part)));
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('rejects unsafe deployment origins', () => {
  for (const bad of ['http://example.com', 'https://user:pass@example.com', 'https://example.com/?x=1', 'https://example.com/#foo']) {
    assert.throws(() => normalizeURL(bad));
  }
});

for (const url of [defaultURL, 'https://caprastudios.co/']) {
  test(`build preserves links and consistent metadata for ${url}`, async () => {
    const output = await mkdtemp(path.join(tmpdir(), 'capra-build-'));
    try {
      // A rebuild must remove retired work from an older output directory.
      await mkdir(path.join(output, 'assets/motion'), {recursive: true});
      await mkdir(path.join(output, 'assets/work'), {recursive: true});
      await writeFile(path.join(output, 'assets/motion/atlanta-wide.mp4'), 'old-output');
      await writeFile(path.join(output, 'assets/work/caprahr.jpg'), 'old-output');
      await mkdir(path.join(output, 'marketing'), {recursive: true});
      await writeFile(path.join(output, 'marketing/index.html'), 'old-output');
      const result = await build(output, url);
      const html = await readFile(path.join(output, 'index.html'), 'utf8');
      assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
      assert.ok(html.includes(`"url": "${url}"`));
      assert.match(html, /href="assets\/site\.css(?:\?[^\"]*)?"/);
      assert.ok(html.includes('href="mailto:info@caprastudios.co'));
      if (url !== defaultURL) assert.equal(html.includes(defaultURL), false);
      const sitemap = await readFile(path.join(output, 'sitemap.xml'), 'utf8');
      assert.ok(sitemap.includes(`<loc>${url}</loc>`));
      for (const page of publicPages.filter(p => !['index.html', '404.html'].includes(p))) {
        const content = await readFile(path.join(output, page), 'utf8');
        assert.ok(content.includes(`<link rel="canonical" href="${url}${page}">`), page);
        assert.ok(sitemap.includes(`<loc>${url}${page}</loc>`), page);
        // Kris's phone number must never be published (spam).
        assert.doesNotMatch(content, /757[-. ]?3000|7707573000/, page);
      }
      // A retired address forwards to its successor and stays out of the sitemap.
      for (const [from, to] of Object.entries(redirects)) {
        const stub = await readFile(path.join(output, from), 'utf8');
        assert.ok(stub.includes(`url=${to || './'}"`) && stub.includes('noindex') && stub.includes(`<link rel="canonical" href="${url}${to}">`), from);
        assert.equal(sitemap.includes(`${url}${from}`), false);
      }
      await assert.rejects(access(path.join(output, 'server')));
      await assert.rejects(access(path.join(output, '.env')));
      await assert.rejects(access(path.join(output, '.local')));
      // The Marketing Room is retired: it is not published, not in the sitemap, and an older copy is removed.
      await assert.rejects(access(path.join(output, 'marketing')));
      assert.equal(sitemap.includes('marketing'), false);
      // The films page ships its three films and their posters.
      for (const film of ['petit-ridge-film', 'buckeye-road-film', 'lookout-mountain-film']) {
        assert.ok((await readFile(path.join(output, `assets/films/${film}.mp4`))).length > 1000000, film);
        await access(path.join(output, `assets/films/${film}-poster.jpg`));
      }
      // Demo scripts and styles ship; the source fragments the pages were assembled from do not.
      await access(path.join(output, 'assets/demos/market-pulse/market-pulse.js'));
      await access(path.join(output, 'assets/demos/ai/brain-demo.js'));
      await assert.rejects(access(path.join(output, 'assets/demos/market-pulse/demo.html')));
      await assert.rejects(access(path.join(output, 'assets/demos/ai/brain-demo.html')));
      await assert.rejects(access(path.join(output, 'assets/work/caprahr.jpg')));
      await assert.rejects(access(path.join(output, 'assets/motion/atlanta-wide.mp4')));
      assert.doesNotMatch(html, /AI-native|AI adoption|AI training|caprahr|atlanta-film/i);
      // A live city or Labs opens in a new tab, and says so: nobody loses the site by trying a demo.
      for (const page of publicPages) {
        const source = await readFile(path.join(output, page), 'utf8');
        for (const [link] of source.matchAll(/<a\b[^>]*href="https:\/\/(?:labs\.caprastudios\.co|(?:[a-z-]+\.)?capra-city\.pages\.dev)[^>]*>[\s\S]*?<\/a>/g)) {
          assert.match(link, /target="_blank" rel="noopener noreferrer"/, `${page}: ${link.slice(0, 120)}`);
          assert.match(link, /opens in a new tab/, `${page}: ${link.slice(0, 120)}`);
        }
      }
      const film = await readFile(path.join(output, 'assets/motion/trailgoat-brand-film.mp4'));
      assert.ok(film.length > 1000);
      const notFound = await readFile(path.join(output, '404.html'), 'utf8');
      assert.ok(notFound.includes(`href="${url}"`));
      assert.deepEqual(result.files.sort(), ['.nojekyll','assets',...publicPages,...Object.keys(redirects),'robots.txt','sitemap.xml'].sort());
    } finally { await rm(output, { recursive: true, force: true }); }
  });
}
