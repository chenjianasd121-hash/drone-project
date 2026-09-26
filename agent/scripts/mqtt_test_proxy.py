#!/usr/bin/env python3
"""Optional loopback-only test proxy. offline/online affects these client sockets, not EMQX."""

from __future__ import annotations

import select
import socket
import socketserver
import threading


class Proxy(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = False

    def __init__(self, port: int = 18884) -> None:
        self.online = threading.Event()
        self.online.set()
        self.lock = threading.Lock()
        self.connections: set[socket.socket] = set()
        super().__init__(("127.0.0.1", port), Forward)

    def go_offline(self) -> None:
        self.online.clear()
        with self.lock:
            for connection in self.connections:
                try:
                    connection.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass


class Forward(socketserver.BaseRequestHandler):
    server: Proxy

    def handle(self) -> None:
        if not self.server.online.is_set():
            return
        upstream: socket.socket | None = None
        try:
            upstream = socket.create_connection(("127.0.0.1", 1883), timeout=1)
            self.request.settimeout(1)
            with self.server.lock:
                self.server.connections.update((self.request, upstream))
            while self.server.online.is_set():
                readable, _, _ = select.select([self.request, upstream], [], [], 0.2)
                for source in readable:
                    data = source.recv(65536)
                    if not data:
                        return
                    target = upstream if source is self.request else self.request
                    target.sendall(data)
        except OSError:
            pass
        finally:
            with self.server.lock:
                self.server.connections.discard(self.request)
                if upstream:
                    self.server.connections.discard(upstream)
                    upstream.close()


def main() -> int:
    proxy = Proxy()
    thread = threading.Thread(target=proxy.serve_forever, name="cloudwing-test-proxy")
    thread.start()
    print("127.0.0.1:18884 -> 127.0.0.1:1883; commands: offline, online, quit", flush=True)
    try:
        while True:
            command = input().strip().lower()
            if command == "offline":
                proxy.go_offline()
                print("test clients offline; EMQX unchanged", flush=True)
            elif command == "online":
                proxy.online.set()
                print("test proxy online; wait for client exponential retry", flush=True)
            elif command == "quit":
                break
    except (KeyboardInterrupt, EOFError):
        pass
    finally:
        proxy.go_offline()
        proxy.shutdown()
        proxy.server_close()
        thread.join()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
