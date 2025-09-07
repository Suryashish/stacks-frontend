'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Code2, 
  GitBranch, 
  Settings, 
  FileText, 
  Play,
  Menu,
  X,
  Github,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  onNewContract?: () => void;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
}

export function Header({ onNewContract, onAnalyze, isAnalyzing }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="glass-effect sticky top-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Code2 className="h-8 w-8 text-blue-400" />
                <div className="absolute inset-0 h-8 w-8 text-blue-400 animate-pulse opacity-50" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  Clarity Analyzer
                </h1>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Smart Contract Analysis Platform
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-300 hover:text-white hover:bg-white/10"
            >
              <FileText className="h-4 w-4 mr-2" />
              Contracts
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-300 hover:text-white hover:bg-white/10"
            >
              <GitBranch className="h-4 w-4 mr-2" />
              Dependencies
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="text-slate-300 hover:text-white hover:bg-white/10"
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            {onNewContract && (
              <Button
                variant="outline"
                size="sm"
                onClick={onNewContract}
                className="hidden sm:flex border-blue-400/50 text-blue-400 hover:bg-blue-400/10"
              >
                <FileText className="h-4 w-4 mr-2" />
                New Contract
              </Button>
            )}

            {onAnalyze && (
              <Button
                onClick={onAnalyze}
                disabled={isAnalyzing}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 glow"
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin h-4 w-4 mr-2 border-2 border-white/30 border-t-white rounded-full" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Analyze
                  </>
                )}
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-white"
              asChild
            >
              <Link href="https://github.com" target="_blank" rel="noopener noreferrer">
                <Github className="h-4 w-4" />
              </Link>
            </Button>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-slate-400 hover:text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 py-4">
            <div className="flex flex-col space-y-2">
              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-slate-300 hover:text-white hover:bg-white/10"
              >
                <FileText className="h-4 w-4 mr-2" />
                Contracts
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-slate-300 hover:text-white hover:bg-white/10"
              >
                <GitBranch className="h-4 w-4 mr-2" />
                Dependencies
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-slate-300 hover:text-white hover:bg-white/10"
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>

              {onNewContract && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onNewContract}
                  className="justify-start mt-2 border-blue-400/50 text-blue-400 hover:bg-blue-400/10"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  New Contract
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
