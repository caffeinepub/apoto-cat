import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from './ui/button';
import { LogIn, LogOut } from 'lucide-react';

export function AuthStatus() {
    const { identity, login, clear, isLoggingIn, isInitializing } = useInternetIdentity();

    const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

    if (isInitializing) {
        return (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span>Loading...</span>
            </div>
        );
    }

    if (isAuthenticated) {
        const principal = identity.getPrincipal().toString();
        const shortPrincipal = `${principal.slice(0, 5)}...${principal.slice(-3)}`;

        return (
            <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">
                    {shortPrincipal}
                </span>
                <Button
                    onClick={clear}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                >
                    <LogOut className="h-4 w-4" />
                    Logout
                </Button>
            </div>
        );
    }

    return (
        <Button
            onClick={login}
            disabled={isLoggingIn}
            variant="default"
            size="sm"
            className="gap-2"
        >
            {isLoggingIn ? (
                <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    <span>Logging in...</span>
                </>
            ) : (
                <>
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                </>
            )}
        </Button>
    );
}
