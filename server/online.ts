import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// One-click internet host launcher: starts the authoritative Mah Jong server
// and a Cloudflare Quick Tunnel together, waits until the public URL is
// actually reachable (DNS propagated + tunnel connected), then opens your
// browser directly to the live https://*.trycloudflare.com URL so "Copy invite
// link" in the waiting room copies the public shareable URL.

const PREFERRED_PORT = Number(process.env.PORT) || 5174;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distIndex = path.join(rootDir, 'dist', 'index.html');

if (!existsSync(distIndex)) {
    console.error('No client build found in dist/. Run "npm run build" first.');
    process.exit(1);
}

const isWin = process.platform === 'win32';
const children: ChildProcess[] = [];
let shuttingDown = false;

function shutdown(code = 0): void {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const child of children) {
        if (!child.killed) {
            try {
                child.kill();
            } catch {
                // Ignore already-exited children.
            }
        }
    }
    process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

function isPortFree(port: number): Promise<boolean> {
    return new Promise((resolve) => {
        const srv = net.createServer();
        srv.once('error', () => resolve(false));
        srv.once('listening', () => {
            srv.close(() => resolve(true));
        });
        srv.listen(port, '0.0.0.0');
    });
}

async function findFreePort(startPort: number): Promise<number> {
    for (let port = startPort; port < startPort + 20; port++) {
        if (await isPortFree(port)) return port;
    }
    return startPort;
}

async function waitForPublicUrl(url: string, maxAttempts = 25): Promise<boolean> {
    for (let i = 0; i < maxAttempts; i++) {
        if (shuttingDown) return false;
        try {
            const res = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(3000) });
            if (res.ok) return true;
        } catch {
            // DNS not propagated yet or tunnel still registering — retry shortly.
        }
        await new Promise(r => setTimeout(r, 1000));
    }
    return false;
}

function openBrowser(url: string): void {
    try {
        if (isWin) {
            spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
        } else if (process.platform === 'darwin') {
            spawn('open', [url], { stdio: 'ignore', detached: true }).unref();
        } else {
            spawn('xdg-open', [url], { stdio: 'ignore', detached: true }).unref();
        }
    } catch {
        // Non-fatal: the URL is still printed in the console.
    }
}

function copyToClipboard(text: string): void {
    try {
        const cmd = isWin ? 'clip' : process.platform === 'darwin' ? 'pbcopy' : null;
        if (!cmd) return;
        const proc = spawn(cmd, [], { stdio: ['pipe', 'ignore', 'ignore'] });
        proc.stdin.write(text);
        proc.stdin.end();
    } catch {
        // Non-fatal.
    }
}

async function main(): Promise<void> {
    const port = await findFreePort(PREFERRED_PORT);
    if (port !== PREFERRED_PORT) {
        console.log(`Port ${PREFERRED_PORT} is already in use; using port ${port} instead.`);
    }

    console.log('');
    console.log('Starting American Mah Jong server...');

    const serverProc = isWin
        ? spawn('cmd', ['/c', 'npx', 'tsx', 'server/index.ts'], {
            cwd: rootDir,
            env: { ...process.env, PORT: String(port) },
            stdio: ['ignore', 'pipe', 'pipe'],
        })
        : spawn('npx', ['tsx', 'server/index.ts'], {
            cwd: rootDir,
            env: { ...process.env, PORT: String(port) },
            stdio: ['ignore', 'pipe', 'pipe'],
        });
    children.push(serverProc);

    let tunnelStarted = false;

    serverProc.stdout.on('data', (chunk: Buffer) => {
        const text = chunk.toString();
        process.stdout.write(text);
        if (!tunnelStarted && text.includes('listening on')) {
            tunnelStarted = true;
            startTunnel(port);
        }
    });

    serverProc.stderr.on('data', (chunk: Buffer) => {
        process.stderr.write(chunk.toString());
    });

    serverProc.on('exit', (code) => {
        if (!shuttingDown) {
            console.error(`Game server exited unexpectedly (code ${code ?? 'unknown'}).`);
            shutdown(code ?? 1);
        }
    });
}

function startTunnel(port: number): void {
    console.log('');
    console.log('Opening Cloudflare Quick Tunnel...');

    // Use 127.0.0.1 explicitly (not localhost) so Windows doesn't resolve to
    // IPv6 ::1 while the server listens on IPv4 0.0.0.0.
    const tunnelProc = spawn('cloudflared', ['tunnel', '--url', `http://127.0.0.1:${port}`], {
        cwd: rootDir,
        stdio: ['ignore', 'pipe', 'pipe'],
    });
    children.push(tunnelProc);

    let foundUrl = false;
    const urlPattern = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i;

    const handleOutput = (chunk: Buffer) => {
        const text = chunk.toString();
        if (!foundUrl) {
            const match = text.match(urlPattern);
            if (match) {
                foundUrl = true;
                const publicUrl = match[0];
                console.log(`Tunnel created: ${publicUrl}`);
                console.log('Waiting for Cloudflare DNS & tunnel to become reachable...');
                void waitForPublicUrl(publicUrl).then((ready) => {
                    if (shuttingDown) return;
                    copyToClipboard(publicUrl);
                    console.log('');
                    console.log('====================================================');
                    console.log(ready
                        ? '  American Mah Jong is LIVE online!'
                        : '  Tunnel started (DNS may take a few more seconds)');
                    console.log('');
                    console.log(`  Public URL: ${publicUrl}`);
                    console.log('  (Copied to clipboard & opening in your browser)');
                    console.log('');
                    console.log('  Click "Create a room" -> "Copy invite link" to');
                    console.log('  send friends a one-click link with your room code.');
                    console.log('');
                    console.log('  Keep this window open while playing.');
                    console.log('  Press Ctrl+C or close this window to stop.');
                    console.log('====================================================');
                    console.log('');
                    openBrowser(publicUrl);
                });
            }
        }
    };

    tunnelProc.stdout.on('data', handleOutput);
    tunnelProc.stderr.on('data', handleOutput);

    tunnelProc.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'ENOENT') {
            console.error('');
            console.error('Could not find "cloudflared" on your PATH.');
            console.error('Install it once with:  winget install Cloudflare.cloudflared');
            console.error(`Local server is still running at http://localhost:${port}`);
            console.error('');
        } else {
            console.error('Tunnel failed to start:', err.message);
        }
    });

    tunnelProc.on('exit', (code) => {
        if (!shuttingDown && code !== 0) {
            console.error(`Cloudflare tunnel exited (code ${code ?? 'unknown'}).`);
        }
    });
}

void main();
