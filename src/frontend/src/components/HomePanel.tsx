import { useGetBestScore } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { OnlyUpLogo } from './OnlyUpLogo';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Trophy, Play, Sparkles } from 'lucide-react';

interface HomePanelProps {
    onPlayClick: () => void;
}

export function HomePanel({ onPlayClick }: HomePanelProps) {
    const { identity } = useInternetIdentity();
    const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();
    
    const { data: bestScoreData, isLoading: bestScoreLoading } = useGetBestScore();
    const bestScore = bestScoreData !== null && bestScoreData !== undefined ? Number(bestScoreData) : null;

    return (
        <div className="w-full max-w-4xl flex flex-col gap-8 items-center">
            {/* Hero Section */}
            <div className="flex flex-col items-center gap-6 text-center">
                <div className="relative">
                    <OnlyUpLogo 
                        size="lg" 
                        className="drop-shadow-2xl animate-in fade-in zoom-in duration-500"
                    />
                </div>
                
                <div className="space-y-3 max-w-2xl">
                    <h2 className="text-4xl md:text-5xl font-bold text-foreground">
                        Only Up Challenge!
                    </h2>
                    <p className="text-lg md:text-xl text-muted-foreground">
                        Climb higher and higher! Jump from platform to platform and reach for the sky. How high can you go?
                    </p>
                </div>

                <Button 
                    onClick={onPlayClick} 
                    size="lg" 
                    className="gap-2 text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all"
                >
                    <Play className="h-6 w-6" />
                    Start Climbing
                </Button>
            </div>

            {/* Best Score Section */}
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="flex items-center justify-center gap-2">
                        <Trophy className="h-5 w-5 text-primary" />
                        Your Best Height
                    </CardTitle>
                    <CardDescription>
                        {isAuthenticated ? 'Your highest climb' : 'Login to track your records'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            {bestScoreLoading ? (
                                <div className="text-5xl font-bold text-muted-foreground animate-pulse">
                                    ...
                                </div>
                            ) : bestScore !== null ? (
                                <div className="text-center">
                                    <div className="text-6xl font-bold text-primary">
                                        {bestScore}
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">
                                        meters
                                    </p>
                                </div>
                            ) : (
                                <Alert className="w-full">
                                    <Sparkles className="h-4 w-4" />
                                    <AlertDescription>
                                        No record yet. Play your first game to set a height record!
                                    </AlertDescription>
                                </Alert>
                            )}
                        </>
                    ) : (
                        <Alert className="w-full">
                            <AlertDescription className="text-center">
                                Login with Internet Identity to save and track your best heights across sessions.
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>

            {/* Game Info */}
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>How to Play</CardTitle>
                    <CardDescription>Master the climb and reach new heights</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="font-semibold text-foreground">🎯 Objective</h4>
                            <p className="text-sm text-muted-foreground">
                                Climb as high as possible by jumping from platform to platform. The higher you go, the better your score!
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold text-foreground">🎮 Controls</h4>
                            <p className="text-sm text-muted-foreground">
                                Use Arrow Keys or A/D to move left and right. Press Space or W to jump.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold text-foreground">⭐ Scoring</h4>
                            <p className="text-sm text-muted-foreground">
                                Your score is based on your maximum height reached. Keep climbing to beat your record!
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold text-foreground">⚠️ Game Over</h4>
                            <p className="text-sm text-muted-foreground">
                                Don't fall! If you drop below the bottom of the screen, your run ends.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
