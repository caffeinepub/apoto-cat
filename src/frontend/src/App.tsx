import { useState } from 'react';
import { AuthStatus } from './components/AuthStatus';
import { HomePanel } from './components/HomePanel';
import { GamePanel } from './components/GamePanel';
import { OnlyUpLogo } from './components/OnlyUpLogo';
import { Heart, Home, Gamepad2 } from 'lucide-react';
import { Button } from './components/ui/button';

function App() {
    const [activeView, setActiveView] = useState<'home' | 'game'>('home');

    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            {/* Background */}
            <div 
                className="fixed inset-0 z-0 opacity-20"
                style={{
                    backgroundImage: 'url(/assets/generated/onlyup-background.dim_1920x2160.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'repeat-y',
                }}
            />
            
            {/* Content */}
            <div className="relative z-10 flex flex-col min-h-screen">
                {/* Header */}
                <header className="border-b bg-background/85 backdrop-blur-md sticky top-0 z-50">
                    <div className="container mx-auto px-4 py-3 md:py-4">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <OnlyUpLogo size="md" className="rounded-full" />
                                <h1 className="text-xl md:text-2xl font-bold text-foreground">
                                    Only Up Challenge
                                </h1>
                            </div>
                            
                            {/* Navigation */}
                            <nav className="flex items-center gap-2">
                                <Button
                                    variant={activeView === 'home' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setActiveView('home')}
                                    className="gap-2"
                                >
                                    <Home className="h-4 w-4" />
                                    <span className="hidden sm:inline">Home</span>
                                </Button>
                                <Button
                                    variant={activeView === 'game' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setActiveView('game')}
                                    className="gap-2"
                                >
                                    <Gamepad2 className="h-4 w-4" />
                                    <span className="hidden sm:inline">Game</span>
                                </Button>
                            </nav>
                            
                            <div className="hidden md:block">
                                <AuthStatus />
                            </div>
                        </div>
                        
                        {/* Mobile Auth Status */}
                        <div className="md:hidden mt-3 pt-3 border-t">
                            <AuthStatus />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 container mx-auto px-4 py-8 md:py-12 flex flex-col items-center justify-center">
                    {activeView === 'home' ? (
                        <HomePanel onPlayClick={() => setActiveView('game')} />
                    ) : (
                        <GamePanel onHomeClick={() => setActiveView('home')} />
                    )}
                </main>

                {/* Footer */}
                <footer className="border-t bg-background/85 backdrop-blur-md py-6 mt-auto">
                    <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                        <p className="flex items-center justify-center gap-2 flex-wrap">
                            <span>© {new Date().getFullYear()}. Built with</span>
                            <Heart className="h-4 w-4 text-primary fill-primary" />
                            <span>using</span>
                            <a 
                                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-foreground hover:text-primary transition-colors font-medium"
                            >
                                caffeine.ai
                            </a>
                        </p>
                    </div>
                </footer>
            </div>
        </div>
    );
}

export default App;
