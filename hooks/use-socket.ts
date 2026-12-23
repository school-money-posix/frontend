import { useEffect, useEffectEvent } from "react";
import { useRequest } from "@/hooks/use-request";

const KEEP_ALIVE_INTERVAL = 30_000;
const RECONNECT_DELAY = 3_000;

export function useSocket<T>(
  path: string | null,
  onData: (data: T) => void,
  onOpen?: () => void,
) {
  const request = useRequest();
  const handleData = useEffectEvent(onData);
  const handleOpen = useEffectEvent(() => onOpen?.());

  useEffect(() => {
    if (!path) {
      return;
    }
    let socket: WebSocket;
    let keepAlive: number | undefined;
    let retry: number | undefined;
    let isDisposed = false;

    const connect = () => {
      const protocol = location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(`${protocol}//${location.host}/api${path}`);
      socket.onopen = () => {
        keepAlive = window.setInterval(
          () => socket.send("ping"),
          KEEP_ALIVE_INTERVAL,
        );
        handleOpen();
      };
      socket.onmessage = (event) => {
        if (!isDisposed) {
          handleData(JSON.parse(event.data));
        }
      };
      socket.onclose = () => {
        window.clearInterval(keepAlive);
        if (!isDisposed) {
          retry = window.setTimeout(reconnect, RECONNECT_DELAY);
        }
      };
    };

    const reconnect = () => {
      request("GET", "/user/me")
        .then(() => !isDisposed && connect())
        .catch((error) => {
          if (!isDisposed && !(error instanceof Response)) {
            retry = window.setTimeout(reconnect, RECONNECT_DELAY);
          }
        });
    };

    connect();
    return () => {
      isDisposed = true;
      window.clearTimeout(retry);
      window.clearInterval(keepAlive);
      if (socket.readyState === WebSocket.CONNECTING) {
        socket.onopen = () => socket.close();
      } else {
        socket.close();
      }
    };
  }, [request, path]);
}
