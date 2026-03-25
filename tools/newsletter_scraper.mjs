import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import xml2js from 'xml2js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCES = [
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { name: "The Verge AI", url: "https://www.theverge.com/rss/index.xml" },
  { name: "Hacker News (AI)", url: "https://hnrss.org/newest?q=AI" },
  { name: "MIT Tech Review", url: "https://www.technologyreview.com/feed/" }
];

function extractString(val) {
    if (!val) return "";
    if (typeof val === 'string') return val;
    if (typeof val === 'object') {
        if (val._) return String(val._);
        if (val.$text) return String(val.$text);
        if (val.href) return String(val.href);
        if (Array.isArray(val)) return val.map(extractString).join(", ");
        return JSON.stringify(val);
    }
    return String(val);
}

function extractImageUrl(item, rawSummary) {
    if (item['media:content']) {
        const mc = item['media:content'];
        if (Array.isArray(mc)) {
            const valid = mc.find(x => x.$ && x.$.url);
            if (valid) return extractString(valid.$.url);
        } else if (mc.$ && mc.$.url) {
            return extractString(mc.$.url);
        }
    }
    if (item['media:thumbnail']) {
        const mt = item['media:thumbnail'];
        if (Array.isArray(mt)) {
            const valid = mt.find(x => x.$ && x.$.url);
            if (valid) return extractString(valid.$.url);
        } else if (mt.$ && mt.$.url) {
            return extractString(mt.$.url);
        }
    }
    if (item.enclosure) {
        let enc = item.enclosure;
        if (Array.isArray(enc)) enc = enc.find(x => x.$ && x.$.type && x.$.type.startsWith('image/'));
        if (enc && enc.$ && enc.$.type && enc.$.type.startsWith('image/') && enc.$.url) {
            return extractString(enc.$.url);
        }
    }
    if (rawSummary) {
        const match = rawSummary.match(/<img[^>]+src="([^">]+)"/i);
        if (match && match[1]) return match[1];
    }
    return "";
}

async function fetchFeed(sourceConfig, timeframeHours = 24) {
    console.log(`Fetching from ${sourceConfig.name}...`);
    try {
        const res = await fetch(sourceConfig.url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const parser = new xml2js.Parser({ explicitArray: false });
        const result = await parser.parseStringPromise(text);
        
        const entries = result.rss?.channel?.item || result.feed?.entry;
        if (!entries) return [];
        
        const items = Array.isArray(entries) ? entries : [entries];
        const cutoffTime = new Date(Date.now() - timeframeHours * 60 * 60 * 1000);
        
        const articles = [];
        for (const item of items) {
            const pubDateStr = extractString(item.pubDate || item.published || item.updated);
            if (!pubDateStr) continue;
            
            const pubDate = new Date(pubDateStr);
            if (pubDate >= cutoffTime) {
                let rawSummary = extractString(item.description || item.summary || item.content);
                let imageUrl = extractImageUrl(item, rawSummary);
                
                let summary = rawSummary.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
                // Ensure no runaway length
                if (summary.length > 250) summary = summary.substring(0, 247) + '...';
                
                let link = "";
                if (item.link) {
                    if (Array.isArray(item.link)) {
                        const l = item.link.find(x => x && x.$ && x.$.href);
                        link = l ? l.$.href : extractString(item.link[0]);
                    } else if (typeof item.link === 'object' && item.link.$ && item.link.$.href) {
                        link = item.link.$.href;
                    } else if (typeof item.link === 'object' && item.link.href) {
                        link = item.link.href;
                    } else {
                        link = extractString(item.link);
                    }
                }
                
                let id = extractString(item.guid || item.id || link);
                let title = extractString(item.title);
                
                articles.push({
                    id: id,
                    title: title,
                    url: link,
                    summary: summary,
                    source: sourceConfig.name,
                    published_at: pubDate.toISOString(),
                    image_url: imageUrl
                });
            }
        }
        return articles;
    } catch (e) {
        console.error(`Failed on ${sourceConfig.name}: ${e.message}`);
        return [];
    }
}

async function main() {
    let allArticles = [];
    const sourcesScraped = [];
    for (const source of SOURCES) {
        const articles = await fetchFeed(source, 24);
        if (articles.length > 0) {
            allArticles.push(...articles);
            sourcesScraped.push(source.name);
            console.log(`=> Found ${articles.length} recent articles.`);
        } else {
             console.log(`=> No recent articles within 24h.`);
        }
    }
    
    allArticles.sort((a,b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
    
    allArticles = allArticles.map(a => ({
        id: extractString(a.id),
        title: extractString(a.title),
        url: extractString(a.url),
        summary: extractString(a.summary),
        source: extractString(a.source),
        published_at: extractString(a.published_at),
        image_url: extractString(a.image_url)
    }));
    
    const payload = {
        metadata: {
            last_updated: new Date().toISOString(),
            sources_scraped: sourcesScraped
        },
        articles: allArticles
    };
    
    const tmpDir = path.join(path.dirname(__dirname), '.tmp');
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    
    const outPath = path.join(tmpDir, 'scraped_articles.json');
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
    console.log(`\nSuccessfully saved ${allArticles.length} total articles to ${outPath}`);
}

main();
