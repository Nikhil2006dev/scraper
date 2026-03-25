import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark, BookmarkCheck, ExternalLink, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Article {
  id: string;
  title: string;
  url: string;
  summary: string;
  source: string;
  published_at: string;
  image_url?: string;
}

interface ArticleCardProps {
  article: Article;
  isSaved: boolean;
  onToggleSave: (e: React.MouseEvent) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, isSaved, onToggleSave }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-surface border border-neutral-800 flex flex-col h-full group relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-primary transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out z-20" />
      
      {article.image_url && (
        <div className="w-full h-48 overflow-hidden bg-background relative shrink-0 border-b border-neutral-800">
           <img src={article.image_url} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />
        </div>
      )}
      
      <div className="p-6 flex flex-col justify-between flex-grow">
        <div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-mono font-bold text-primary px-2 py-1 bg-primary/10 tracking-wider uppercase inline-block">
              {article.source}
            </span>
            <button 
              onClick={onToggleSave}
              title={isSaved ? "Remove from Saved" : "Save Article"}
              className="text-neutral-500 hover:text-primary transition-colors p-1"
            >
              {isSaved ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5" />}
            </button>
          </div>
          
          <h3 className="font-heading text-xl font-bold mb-3 line-clamp-2 mt-2 group-hover:text-primary transition-colors">
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              {article.title}
            </a>
          </h3>
          
          <p className="text-neutral-400 text-sm mb-6 line-clamp-3 font-sans leading-relaxed">
            {article.summary}
          </p>
        </div>
        
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-800">
          <div className="flex items-center text-xs text-neutral-500 font-mono">
            <Calendar className="w-3 h-3 mr-1.5" />
            {formatDistanceToNow(new Date(article.published_at), { addSuffix: true })}
          </div>
          
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Read <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </div>
      </div>
    </motion.div>
  );
};
