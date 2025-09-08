'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { connect, disconnect, isConnected, getLocalStorage } from '@stacks/connect';

import { 
  Code2, 
  GitBranch, 
  Settings, 
  FileText, 
  Play,
  Menu,
  X,
  Github,
  ExternalLink,
  Wallet,
  LogOut,
  User
} from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  onNewContract?: () => void;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
}

export function Header({ onNewContract, onAnalyze, isAnalyzing }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [userAddress, setUserAddress] = useState<string>('');

  // Check wallet connection status on mount
  useEffect(() => {
    const checkConnection = () => {
      const connected = isConnected();
      setIsWalletConnected(connected);
      
      if (connected) {
        const userData = getLocalStorage();
        if (userData?.addresses?.stx?.[0]?.address) {
          setUserAddress(userData.addresses.stx[0].address);
        }
      }
    };

    checkConnection();
  }, []);

  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      
      // Check if already connected
      if (isConnected()) {
        console.log('Already authenticated');
        return;
      }

      // Connect to wallet
      const response = await connect();
      console.log('Connected:', response.addresses);
      
      setIsWalletConnected(true);
      if (response.addresses?.stx?.[0]?.address) {
        setUserAddress(response.addresses.stx[0].address);
      }
    //   make sure to reload the page to update the state
    window.location.reload();

    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    try {
      disconnect();
      setIsWalletConnected(false);
      setUserAddress('');
      console.log('User disconnected');
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
    }
  };

  const truncateAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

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
                  Interrolation
                </h1>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Development on a new level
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

            {/* Wallet Connection */}
            {!isWalletConnected ? (
              <Button
                onClick={connectWallet}
                disabled={isConnecting}
                className="bg-gradient-to-r from-orange-500 to-yellow-600 hover:from-orange-600 hover:to-yellow-700 text-white border-0"
              >
                {isConnecting ? (
                  <>
                    <div className="animate-spin h-4 w-4 mr-2 border-2 border-white/30 border-t-white rounded-full" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Wallet className="h-4 w-4 mr-2" />
                    Connect Wallet
                  </>
                )}
              </Button>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="hidden sm:flex items-center space-x-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <User className="h-4 w-4 text-green-400" />
                  <span className="text-sm text-green-400 font-mono">
                    {truncateAddress(userAddress)}
                  </span>
                </div>
                <Button
                  onClick={disconnectWallet}
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-red-400 hover:bg-red-400/10"
                  title="Disconnect Wallet"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            )}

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

              {/* Mobile Wallet Connection */}
              <div className="pt-2 border-t border-white/10 mt-2">
                {!isWalletConnected ? (
                  <Button
                    onClick={connectWallet}
                    disabled={isConnecting}
                    className="w-full justify-start bg-gradient-to-r from-orange-500 to-yellow-600 hover:from-orange-600 hover:to-yellow-700 text-white border-0"
                  >
                    {isConnecting ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white/30 border-t-white rounded-full" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Wallet className="h-4 w-4 mr-2" />
                        Connect Wallet
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <User className="h-4 w-4 text-green-400" />
                      <span className="text-sm text-green-400 font-mono">
                        {truncateAddress(userAddress)}
                      </span>
                    </div>
                    <Button
                      onClick={disconnectWallet}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-400/10"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Disconnect Wallet
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}