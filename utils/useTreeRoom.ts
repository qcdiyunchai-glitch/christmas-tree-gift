import { useCallback, useEffect, useRef, useState } from 'react';
import type { DataConnection, Peer } from 'peerjs';

type Status = 'idle' | 'starting' | 'waiting' | 'connected' | 'error';
type Room = {
  status: Status;
  invite: string;
  mine: boolean;
  theirs: boolean;
  message: string;
};
type Session = {
  peer?: Peer;
  channel?: DataConnection;
  timer?: number;
};

const emptyRoom: Room = { status: 'idle', invite: '', mine: false, theirs: false, message: '' };
const roomPattern = /^noel-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function readRoomInvite() {
  const id = new URLSearchParams(location.hash.slice(1)).get('room');
  return id && roomPattern.test(id) ? id : '';
}

export function useTreeRoom() {
  const [room, setRoom] = useState<Room>(emptyRoom);
  const active = useRef<Session | null>(null);
  const lit = useRef(false);

  const disconnect = useCallback(() => {
    const session = active.current;
    active.current = null;
    lit.current = false;
    if (!session) return;
    window.clearTimeout(session.timer);
    session.peer?.destroy();
  }, []);

  useEffect(() => disconnect, [disconnect]);

  async function connect(hostId?: string) {
    disconnect();
    const session: Session = {};
    active.current = session;
    const hosting = !hostId;
    setRoom({ ...emptyRoom, status: 'starting' });

    function fail(message: string) {
      if (active.current !== session) return;
      disconnect();
      setRoom({ ...emptyRoom, status: 'error', message });
    }

    session.timer = window.setTimeout(
      () => fail('暂时连不上。请让开启房间的一方保持页面打开，再试一次。'),
      18000,
    );

    try {
      const { Peer } = await import('peerjs');
      if (active.current !== session) return;
      const peer = hosting ? new Peer(`noel-${crypto.randomUUID()}`) : new Peer();
      session.peer = peer;

      function bind(channel: DataConnection) {
        if (session.channel) {
          channel.close();
          return;
        }

        session.channel = channel;
        window.clearTimeout(session.timer);
        session.timer = window.setTimeout(() => {
          fail('两台设备暂时无法直连。可以换一个网络，或让对方重新创建房间。');
        }, 18000);

        channel.on('open', () => {
          if (active.current !== session) return;
          window.clearTimeout(session.timer);
          setRoom((previous) => ({ ...previous, status: 'connected' }));
        });

        channel.on('data', (data) => {
          if (active.current === session && data === 'light-star') {
            setRoom((previous) => ({ ...previous, theirs: true }));
          }
        });

        channel.on('close', () => {
          if (active.current !== session || session.channel !== channel) return;
          window.clearTimeout(session.timer);
          session.channel = undefined;
          lit.current = false;
          if (hosting && !peer.disconnected) {
            setRoom((previous) => ({ ...previous, status: 'waiting', mine: false, theirs: false }));
          } else {
            fail('对方离开了房间。请让对方重新打开页面后再试。');
          }
        });
        channel.on('error', () => fail('连接中断了，请重新试一次。'));
      }

      peer.on('open', (id) => {
        if (active.current !== session) return;
        if (hostId) {
          bind(peer.connect(hostId, { serialization: 'json', reliable: true }));
          return;
        }
        window.clearTimeout(session.timer);
        const invite = new URL(location.href);
        invite.hash = new URLSearchParams({ room: id }).toString();
        setRoom({ ...emptyRoom, status: 'waiting', invite: invite.href });
      });

      peer.on('connection', (channel) => {
        if (hosting && active.current === session) bind(channel);
        else channel.close();
      });
      peer.on('disconnected', () => {
        if (!session.channel?.open) fail('房间服务断开了，请重新试一次。');
      });
      peer.on('error', (error) => {
        fail(error.type === 'peer-unavailable'
          ? '房间还没准备好。请让创建者保持页面打开，再试一次。'
          : '暂时连不上房间服务，请稍后重试。');
      });
    } catch {
      fail('这个浏览器暂时无法开启双人房间，可以用系统浏览器试试。');
    }
  }

  function light() {
    const channel = active.current?.channel;
    if (!channel?.open || lit.current) return;
    try {
      channel.send('light-star');
      lit.current = true;
      setRoom((previous) => ({ ...previous, mine: true }));
    } catch {
      disconnect();
      setRoom({ ...emptyRoom, status: 'error', message: '连接中断了，请重新连接后再点亮。' });
    }
  }

  const leave = useCallback(() => {
    disconnect();
    setRoom(emptyRoom);
  }, [disconnect]);

  return { room, connect, light, leave };
}
