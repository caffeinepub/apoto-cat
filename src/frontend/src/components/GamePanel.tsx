import { useEffect, useRef, useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetBestScore, useSubmitScore } from '../hooks/useQueries';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertCircle, Trophy, Play, Home } from 'lucide-react';

interface Platform {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Player {
    x: number;
    y: number;
    width: number;
    height: number;
    vx: number;
    vy: number;
    onGround: boolean;
}

interface GamePanelProps {
    onHomeClick: () => void;
}

export function GamePanel({ onHomeClick }: GamePanelProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameStateRef = useRef({
        player: {
            x: 400,
            y: 500,
            width: 40,
            height: 48,
            vx: 0,
            vy: 0,
            onGround: false,
        } as Player,
        platforms: [] as Platform[],
        cameraY: 0,
        runStartY: 0,
        maxHeight: 0,
        currentHeight: 0,
        gameOver: false,
        gameStarted: false,
        scoreSubmitted: false,
        keys: {} as Record<string, boolean>,
        lastTime: 0,
        images: {
            player: null as HTMLImageElement | null,
            platform: null as HTMLImageElement | null,
            background: null as HTMLImageElement | null,
        },
        imagesLoaded: false,
    });
    const animationFrameRef = useRef<number | undefined>(undefined);

    const { identity } = useInternetIdentity();
    const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();
    
    const { data: bestScoreData, isLoading: bestScoreLoading, error: bestScoreError } = useGetBestScore();
    const submitScoreMutation = useSubmitScore();

    const [finalHeight, setFinalHeight] = useState<number>(0);
    const [showGameOver, setShowGameOver] = useState(false);

    const bestScore = bestScoreData !== null && bestScoreData !== undefined ? Number(bestScoreData) : 0;

    // Game constants
    const GRAVITY = 0.6;
    const JUMP_FORCE = -12;
    const MOVE_SPEED = 5;
    const PLATFORM_WIDTH = 200;
    const PLATFORM_HEIGHT = 20;
    const DEATH_LINE_OFFSET = 100;

    // Load images
    useEffect(() => {
        const state = gameStateRef.current;
        let loadedCount = 0;
        const totalImages = 3;

        const checkAllLoaded = () => {
            loadedCount++;
            if (loadedCount === totalImages) {
                state.imagesLoaded = true;
            }
        };

        const playerImg = new Image();
        playerImg.src = '/assets/generated/onlyup-player.dim_128x128.png';
        playerImg.onload = checkAllLoaded;
        playerImg.onerror = () => {
            console.warn('Failed to load player image, using fallback');
            checkAllLoaded();
        };
        state.images.player = playerImg;

        const platformImg = new Image();
        platformImg.src = '/assets/generated/onlyup-platform.dim_256x64.png';
        platformImg.onload = checkAllLoaded;
        platformImg.onerror = () => {
            console.warn('Failed to load platform image, using fallback');
            checkAllLoaded();
        };
        state.images.platform = platformImg;

        const backgroundImg = new Image();
        backgroundImg.src = '/assets/generated/onlyup-background.dim_1920x2160.png';
        backgroundImg.onload = checkAllLoaded;
        backgroundImg.onerror = () => {
            console.warn('Failed to load background image, using fallback');
            checkAllLoaded();
        };
        state.images.background = backgroundImg;
    }, []);

    const generatePlatforms = (startY: number, endY: number, canvas: HTMLCanvasElement) => {
        const platforms: Platform[] = [];
        const verticalSpacing = 100;
        
        for (let y = startY; y > endY; y -= verticalSpacing) {
            const x = Math.random() * (canvas.width - PLATFORM_WIDTH);
            platforms.push({
                x,
                y,
                width: PLATFORM_WIDTH,
                height: PLATFORM_HEIGHT,
            });
        }
        
        return platforms;
    };

    const initGame = () => {
        const state = gameStateRef.current;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const startY = canvas.height - 200;

        state.player = {
            x: canvas.width / 2 - 20,
            y: startY,
            width: 40,
            height: 48,
            vx: 0,
            vy: 0,
            onGround: false,
        };
        
        state.cameraY = 0;
        state.runStartY = startY;
        state.maxHeight = 0;
        state.currentHeight = 0;
        state.gameOver = false;
        state.gameStarted = true;
        state.scoreSubmitted = false;
        state.lastTime = performance.now();

        // Generate initial platforms
        state.platforms = [];
        
        // Starting platform
        state.platforms.push({
            x: canvas.width / 2 - PLATFORM_WIDTH / 2,
            y: canvas.height - 100,
            width: PLATFORM_WIDTH,
            height: PLATFORM_HEIGHT,
        });
        
        // Generate platforms going up
        state.platforms.push(...generatePlatforms(
            canvas.height - 200,
            -2000,
            canvas
        ));

        setShowGameOver(false);
    };

    const checkPlatformCollision = (player: Player, platform: Platform): boolean => {
        return (
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width &&
            player.y + player.height > platform.y &&
            player.y + player.height < platform.y + platform.height + 10 &&
            player.vy >= 0
        );
    };

    const gameLoop = (currentTime: number) => {
        const state = gameStateRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        
        if (!canvas || !ctx || !state.gameStarted || state.gameOver || !state.imagesLoaded) {
            animationFrameRef.current = requestAnimationFrame(gameLoop);
            return;
        }

        const deltaTime = Math.min((currentTime - state.lastTime) / 1000, 0.1);
        state.lastTime = currentTime;

        const player = state.player;

        // Handle input
        if (state.keys['ArrowLeft'] || state.keys['a'] || state.keys['A']) {
            player.vx = -MOVE_SPEED;
        } else if (state.keys['ArrowRight'] || state.keys['d'] || state.keys['D']) {
            player.vx = MOVE_SPEED;
        } else {
            player.vx = 0;
        }

        // Jump
        if ((state.keys[' '] || state.keys['ArrowUp'] || state.keys['w'] || state.keys['W']) && player.onGround) {
            player.vy = JUMP_FORCE;
            player.onGround = false;
        }

        // Apply gravity
        player.vy += GRAVITY;

        // Update position
        player.x += player.vx;
        player.y += player.vy;

        // Wrap around screen horizontally
        if (player.x + player.width < 0) {
            player.x = canvas.width;
        } else if (player.x > canvas.width) {
            player.x = -player.width;
        }

        // Check platform collisions
        player.onGround = false;
        state.platforms.forEach(platform => {
            if (checkPlatformCollision(player, platform)) {
                player.y = platform.y - player.height;
                player.vy = 0;
                player.onGround = true;
            }
        });

        // Update camera to follow player upward
        const targetCameraY = Math.min(0, canvas.height / 2 - player.y);
        if (targetCameraY < state.cameraY) {
            state.cameraY = targetCameraY;
        }

        // Calculate current height (distance from starting position)
        const heightFromStart = Math.max(0, state.runStartY - player.y);
        state.currentHeight = Math.floor(heightFromStart / 10);
        state.maxHeight = Math.max(state.maxHeight, state.currentHeight);

        // Generate new platforms above
        const highestPlatform = state.platforms.reduce((highest, p) => 
            Math.min(highest, p.y), 0);
        
        if (highestPlatform > -state.cameraY - canvas.height * 2) {
            state.platforms.push(...generatePlatforms(
                highestPlatform - 100,
                highestPlatform - 2000,
                canvas
            ));
        }

        // Remove platforms far below
        state.platforms = state.platforms.filter(p => 
            p.y < -state.cameraY + canvas.height + 200
        );

        // Check death (fell below screen)
        const deathLine = -state.cameraY + canvas.height + DEATH_LINE_OFFSET;
        if (player.y > deathLine && !state.scoreSubmitted) {
            state.gameOver = true;
            state.scoreSubmitted = true;
            setFinalHeight(state.maxHeight);
            setShowGameOver(true);
            
            // Submit score only if authenticated and height > 0
            if (isAuthenticated && state.maxHeight > 0) {
                submitScoreMutation.mutate(BigInt(Math.floor(state.maxHeight)));
            }
        }

        // Render
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(0, state.cameraY);

        // Draw background
        if (state.images.background && state.images.background.complete) {
            const bgHeight = state.images.background.height;
            const bgWidth = state.images.background.width;
            const scale = canvas.width / bgWidth;
            const scaledHeight = bgHeight * scale;
            
            // Draw repeating background
            const startY = Math.floor((-state.cameraY - canvas.height) / scaledHeight) * scaledHeight;
            for (let y = startY; y < -state.cameraY + canvas.height * 2; y += scaledHeight) {
                ctx.drawImage(state.images.background, 0, y, canvas.width, scaledHeight);
            }
        } else {
            // Fallback gradient background
            const gradient = ctx.createLinearGradient(0, -state.cameraY, 0, -state.cameraY + canvas.height);
            gradient.addColorStop(0, 'oklch(0.85 0.05 220)');
            gradient.addColorStop(1, 'oklch(0.95 0.03 220)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, -state.cameraY, canvas.width, canvas.height);
        }

        // Draw platforms
        state.platforms.forEach(platform => {
            if (state.images.platform && state.images.platform.complete) {
                ctx.drawImage(
                    state.images.platform,
                    platform.x,
                    platform.y,
                    platform.width,
                    platform.height
                );
            } else {
                ctx.fillStyle = 'oklch(0.45 0.15 25)';
                ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                ctx.strokeStyle = 'oklch(0.35 0.15 25)';
                ctx.lineWidth = 2;
                ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
            }
        });

        // Draw player
        if (state.images.player && state.images.player.complete) {
            ctx.drawImage(
                state.images.player,
                player.x,
                player.y,
                player.width,
                player.height
            );
        } else {
            ctx.fillStyle = 'oklch(0.55 0.20 30)';
            ctx.fillRect(player.x, player.y, player.width, player.height);
            ctx.strokeStyle = 'oklch(0.35 0.20 30)';
            ctx.lineWidth = 2;
            ctx.strokeRect(player.x, player.y, player.width, player.height);
        }

        ctx.restore();

        // Draw HUD (fixed to screen)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(10, 10, 200, 80);
        
        ctx.fillStyle = 'oklch(0.95 0.02 25)';
        ctx.font = 'bold 18px system-ui';
        ctx.fillText(`Height: ${state.currentHeight}m`, 20, 35);
        ctx.fillText(`Best: ${Math.max(bestScore, state.maxHeight)}m`, 20, 60);

        animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D', ' '].includes(e.key)) {
                e.preventDefault();
                gameStateRef.current.keys[e.key] = true;
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            gameStateRef.current.keys[e.key] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        animationFrameRef.current = requestAnimationFrame(gameLoop);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            if (animationFrameRef.current !== undefined) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isAuthenticated, bestScore]);

    return (
        <div className="w-full max-w-4xl flex flex-col gap-4">
            {/* Back to Home Button */}
            <div className="flex justify-start">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onHomeClick}
                    className="gap-2"
                >
                    <Home className="h-4 w-4" />
                    Back to Home
                </Button>
            </div>

            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Only Up Challenge</CardTitle>
                    <CardDescription>
                        Jump from platform to platform and climb as high as you can! Use Arrow keys or A/D to move, Space or W to jump.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                    {bestScoreError && (
                        <Alert variant="destructive" className="w-full">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                Failed to load best height: {bestScoreError.message}
                            </AlertDescription>
                        </Alert>
                    )}

                    {submitScoreMutation.error && (
                        <Alert variant="destructive" className="w-full">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                Failed to submit height: {submitScoreMutation.error.message}
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="flex gap-4 items-center justify-center w-full flex-wrap">
                        <div className="flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-primary" />
                            <span className="text-sm font-medium">
                                Best Height: {bestScoreLoading ? '...' : `${bestScore}m`}
                            </span>
                        </div>
                    </div>

                    <div className="relative w-full max-w-2xl">
                        <canvas
                            ref={canvasRef}
                            width={800}
                            height={600}
                            className="w-full border-2 border-border rounded-lg bg-background shadow-lg"
                        />

                        {!gameStateRef.current.gameStarted && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm rounded-lg">
                                <div className="text-center space-y-4 p-6">
                                    <h3 className="text-2xl font-bold">Ready to Climb?</h3>
                                    <p className="text-muted-foreground">
                                        Jump from platform to platform and reach for the sky!
                                    </p>
                                    <Button onClick={initGame} size="lg" className="gap-2">
                                        <Play className="h-5 w-5" />
                                        Start Game
                                    </Button>
                                </div>
                            </div>
                        )}

                        {showGameOver && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm rounded-lg">
                                <div className="text-center space-y-4 p-6">
                                    <h3 className="text-2xl font-bold">Game Over!</h3>
                                    <div className="space-y-2">
                                        <p className="text-lg">
                                            Height Reached: <span className="font-bold text-primary">{finalHeight}m</span>
                                        </p>
                                        {finalHeight > bestScore && isAuthenticated && (
                                            <p className="text-sm text-green-600 dark:text-green-400 font-semibold">
                                                🎉 New Record!
                                            </p>
                                        )}
                                        {!isAuthenticated && finalHeight > 0 && (
                                            <p className="text-sm text-muted-foreground">
                                                Login to save your best height
                                            </p>
                                        )}
                                    </div>
                                    <Button onClick={initGame} size="lg" className="gap-2">
                                        <Play className="h-5 w-5" />
                                        Play Again
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
