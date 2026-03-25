import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ArticleCard } from './components/ArticleCard';
import { ShaderAnimation } from './components/ui/shader-animation';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';
// @ts-ignore
import payload from './data.json';

interface Article {
  id: string;
  title: string;
  url: string;
  summary: string;
  source: string;
  published_at: string;
  image_url?: string;
}

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'latest' | 'saved'>('latest');
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function initData() {
      const fetched: Article[] = payload.articles || [];
      
      const { data: dbSaved, error } = await supabase
        .from('saved_articles')
        .select('*');
        
      if (error) {
        console.error("Error fetching saved articles from Supabase:", error);
      }
      
      const savedArticlesFull: Article[] = dbSaved || [];
      const initialSaved = new Set<string>(savedArticlesFull.map(a => a.id));
      
      const allUnique = [...fetched];
      savedArticlesFull.forEach(sa => {
        if (!allUnique.find(a => a.id === sa.id)) {
          allUnique.push(sa);
        }
      });

      allUnique.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

      setArticles(allUnique);
      setSavedIds(initialSaved);
      setLoading(false);
    }
    
    initData();
  }, []);

  const toggleSave = async (article: Article) => {
    const currentlySaved = savedIds.has(article.id);
    
    setSavedIds(prev => {
      const next = new Set(prev);
      currentlySaved ? next.delete(article.id) : next.add(article.id);
      return next;
    });

    if (currentlySaved) {
      const { error } = await supabase
        .from('saved_articles')
        .delete()
        .eq('id', article.id);
        
      if (error) {
        console.error("Failed to delete article", error);
        setSavedIds(prev => new Set(prev).add(article.id));
      }
    } else {
      const { error } = await supabase
        .from('saved_articles')
        .upsert({
          id: article.id,
          title: article.title,
          url: article.url,
          summary: article.summary,
          source: article.source,
          published_at: article.published_at,
          image_url: article.image_url || null
        });
        
      if (error) {
        console.error("Failed to save article", error);
        setSavedIds(prev => {
          const next = new Set(prev);
          next.delete(article.id);
          return next;
        });
      }
    }
  };

  const displayedArticles = activeTab === 'latest' 
    ? articles
    : articles.filter(a => savedIds.has(a.id));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-8 md:py-12">
        <div className="relative w-full h-[350px] md:h-[450px] mb-12 rounded-xl overflow-hidden border border-neutral-800 flex flex-col justify-center bg-background">
          <div className="absolute inset-0 z-0">
             <ShaderAnimation />
          </div>
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-background to-transparent opacity-80" />
          
          <motion.div className="relative z-20 px-8 md:px-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-primary mb-4 shrink-0 [text-shadow:_0_4px_12px_rgb(0_0_0_/_80%)]">Daily AI Brief</h1>
            <p className="text-neutral-300 max-w-2xl text-lg md:text-xl md:leading-relaxed [text-shadow:_0_2px_8px_rgb(0_0_0_/_80%)]">
              Curated intelligence aggregated from top sources. The landscape moves fast; here’s what you missed in the last 24 hours.
            </p>
          </motion.div>
        </div>
        
        <header className="mb-8">
          <div className="flex space-x-2 border-b border-neutral-800 pb-[1px]">
            <button 
              onClick={() => setActiveTab('latest')}
              className={`px-6 py-3 font-heading font-bold tracking-wide transition-colors relative ${activeTab === 'latest' ? 'text-textPrimary' : 'text-neutral-500 hover:text-neutral-300'}`}
            >
              LATEST NOISE
              {activeTab === 'latest' && (
                <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-[2px] bg-primary" />
              )}
            </button>
            <button 
              onClick={() => setActiveTab('saved')}
              className={`px-6 py-3 font-heading font-bold tracking-wide transition-colors relative ${activeTab === 'saved' ? 'text-textPrimary' : 'text-neutral-500 hover:text-neutral-300'}`}
            >
              SAVED INTEL ({savedIds.size})
              {activeTab === 'saved' && (
                <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-[2px] bg-primary" />
              )}
            </button>
          </div>
        </header>

        {loading ? (
             <div className="py-20 text-center text-primary animate-pulse font-mono tracking-widest text-sm">
                ESTABLISHING SECURE CLOUD UPLINK...
             </div>
        ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode='popLayout'>
            {displayedArticles.length > 0 ? (
              displayedArticles.map(article => (
                <ArticleCard 
                  key={article.id} 
                  article={article} 
                  isSaved={savedIds.has(article.id)} 
                  onToggleSave={(e) => { e.preventDefault(); toggleSave(article); }} 
                />
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="col-span-full py-20 text-center border border-dashed border-neutral-800 flex flex-col items-center"
              >
                <div className="text-primary font-mono text-sm mb-2 opacity-50">NO DATA FOUND</div>
                <div className="text-neutral-600">Your queue is currently empty.</div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        )}
      </main>
    </div>
  );
}

export default App;
