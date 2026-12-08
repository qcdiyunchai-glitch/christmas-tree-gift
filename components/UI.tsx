import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, Camera, Check, ChevronRight, Gift, ImagePlus, Link2, Mail, Orbit, Sparkles, Star, Trees } from 'lucide-react';
import { TREE_CONFIG } from '../constants';
import { gift } from '../gift';
import { useStore } from '../store';
import { TreeMorphState } from '../types';
import { compressImageFile } from '../utils/photoUpload';
import { readRoomInvite, useTreeRoom } from '../utils/useTreeRoom';
import Dialog from './Dialog';
import GestureController from './GestureController';

const presents = [
  { id: 'memory', title: '一张冬日照片', description: '把这一刻收好', icon: ImagePlus },
  { id: 'voice', title: '一句悄悄话', description: '天气冷的时候再听', icon: Mail },
  { id: 'quiz', title: '一道小谜题', description: '猜猜我的答案', icon: Sparkles },
] as const;
type Present = (typeof presents)[number]['id'];
type Panel = Present | 'room' | 'letter';

const panelNames = { memory: '一张冬日照片', voice: '一句悄悄话', quiz: '一道小谜题', room: '一起点亮星星', letter: '给你的一封信' };

export default function UI({ scene }: { scene: ReactNode }) {
  const [inviteId, setInviteId] = useState(readRoomInvite);
  const [panel, setPanel] = useState<Panel | null>(inviteId ? 'room' : null);
  const [opened, setOpened] = useState<Present[]>([]);
  const [answer, setAnswer] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const inviteInput = useRef<HTMLInputElement>(null);
  const latestUpload = useRef(0);

  const { room, connect, light, leave } = useTreeRoom();
  const camera = useStore((state) => state.isCameraEnabled);
  const setCamera = useStore((state) => state.setCameraEnabled);
  const ready = useStore((state) => state.morphProgress >= 0.8);
  const treeState = useStore((state) => state.treeState);
  const photos = useStore((state) => state.uploadedPhotoUrls);
  const riding = [
    TreeMorphState.RIDE, TreeMorphState.RIDE_PREPARE,
    TreeMorphState.RIDE_RIBBON, TreeMorphState.RIDE_FIREWORK,
  ].includes(treeState);
  const complete = room.mine && room.theirs;

  useEffect(() => {
    function openInvite() {
      const next = readRoomInvite();
      if (!next || next === inviteId) return;
      leave();
      setInviteId(next);
      setUnlocked(false);
      setPanel('room');
    }

    window.addEventListener('hashchange', openInvite);
    return () => window.removeEventListener('hashchange', openInvite);
  }, [inviteId, leave]);

  useEffect(() => {
    if (!complete) return;
    setUnlocked(true);
    useStore.getState().triggerAbsorption(true);
    const timer = window.setTimeout(() => {
      setPanel((current) => current === 'room' ? 'letter' : current);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [complete]);

  function openPresent(id: Present) {
    setOpened((previous) => previous.includes(id) ? previous : [...previous, id]);
    setPanel(id);
  }

  function openRoom() {
    setPanel(unlocked ? 'letter' : 'room');
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(room.invite);
      setCopied(true);
    } catch {
      inviteInput.current?.focus();
      inviteInput.current?.select();
    }
  }

  async function loadPhotos(event: ChangeEvent<HTMLInputElement>) {
    const currentUpload = ++latestUpload.current;
    const files = Array.from(event.target.files ?? []).slice(0, TREE_CONFIG.polaroidCount);
    event.target.value = '';
    if (!files.length) return;
    const decoded = await Promise.allSettled(files.map((file) => compressImageFile(file, 1200)));
    if (currentUpload !== latestUpload.current) return;
    const usable = decoded.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []);
    setPhotoError(usable.length < files.length ? '部分照片无法读取。可以换成 JPG、PNG 或 WebP 再试。' : '');
    if (usable.length) {
      const state = useStore.getState();
      state.uploadedPhotoUrls.forEach((url) => URL.revokeObjectURL(url));
      state.setUploadedPhotoUrls(usable.map((photo) => URL.createObjectURL(photo)));
    }
  }

  function resetPhotos() {
    latestUpload.current++;
    const state = useStore.getState();
    state.uploadedPhotoUrls.forEach((url) => URL.revokeObjectURL(url));
    state.setUploadedPhotoUrls([]);
    setPhotoError('');
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="wordmark" href={import.meta.env.BASE_URL}><Trees size={22} /> 雪夜来信</a>
        <nav aria-label="页面导航">
          <a className="nav-gifts" href="#presents">树下的礼物</a>
          <button className="button button-outline nav-room" onClick={openRoom}><Star size={15} />{unlocked ? '读信' : '双人点灯'}</button>
        </nav>
      </header>

      <main>
        <section className="hero" aria-labelledby="gift-title">
          <div className="hero-content">
            <p className="dedication"><span></span> 给{gift.to}</p>
            <h1 id="gift-title">把这一年，<br />挂在树上<span>。</span></h1>
            <p className="intro">这棵树下有三份礼物。等我们都在的时候，再一起点亮树顶的星星。</p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={() => openPresent('memory')}><Gift size={18} /> 拆第一份礼物 <ArrowRight size={17} /></button>
              <a className="more-link" href="#presents" aria-label="查看全部礼物"><ArrowDown size={18} /></a>
            </div>
          </div>

          <div className={complete ? 'tree-stage tree-stage-lit' : 'tree-stage'}>
            <div className="tree-viewport" aria-label="可拖动旋转的 3D 圣诞树">{scene}</div>
            <div className="stage-top">
              <span className="stage-label"><span></span> {riding ? '正在巡游' : '互动圣诞树'}</span>
              <button className="icon-button" aria-label={camera ? '关闭手势相机' : '开启手势相机'} title={camera ? '关闭手势相机' : '开启手势相机'} aria-pressed={camera} disabled={riding} onClick={() => setCamera(!camera)}><Camera size={19} /></button>
            </div>
            <GestureController />
            <div className="stage-bottom">
              <span>{camera ? '握拳聚拢，张手散开' : '拖动旋转'}</span>
              {riding ? (
                <button className="button stage-button" onClick={() => useStore.getState().exitRide()}>结束巡游</button>
              ) : ready ? (
                <button className="button stage-button" onClick={() => useStore.getState().startRide()}><Orbit size={17} /> 绕树巡游</button>
              ) : (
                <button className="button stage-button" onClick={() => {
                  const state = useStore.getState();
                  state.setCameraEnabled(false);
                  state.setMorphProgress(1);
                  state.setTreeState(TreeMorphState.TREE_SHAPE);
                }}><Sparkles size={16} /> 聚拢星光</button>
              )}
            </div>
          </div>
        </section>

        <section className="presents" id="presents">
          <div className="presents-heading">
            <h2>树下的礼物</h2>
            <div className="photo-actions">
              <input ref={fileInput} hidden type="file" accept="image/*" multiple onChange={loadPhotos} />
              <button className="text-button" onClick={() => fileInput.current?.click()} title="选中的照片只会出现在此设备"><ImagePlus size={16} /> {photos.length ? '更换树上照片' : '添加树上照片'}</button>
              {photos.length > 0 && <button className="text-button" onClick={resetPhotos}>移除</button>}
            </div>
          </div>
          {photoError && <p className="photo-error" role="status">{photoError}</p>}
          <div className="present-grid">
            {presents.map(({ id, title, description, icon: Icon }) => (
              <button className="present-card" key={id} onClick={() => openPresent(id)}>
                <span className="present-icon"><Icon size={20} /></span>
                <span className="present-copy"><strong>{title}</strong><span>{description}</span></span>
                {opened.includes(id) ? <Check className="present-arrow" size={18} aria-label="已打开" /> : <ChevronRight className="present-arrow" size={18} />}
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>圣诞快乐 <Star size={12} /></span>
        <a href="https://github.com/SUertee/3d-interactive-christmas-tree" target="_blank" rel="noreferrer">3D 圣诞树原项目</a>
      </footer>

      {panel && (
        <Dialog key={panel} title={panelNames[panel]} onClose={() => setPanel(null)}>
          {panel === 'memory' && (
            <>
              <figure className="memory-photo"><img src={gift.photo} alt="雪夜中亮着灯的小巷" /><figcaption>{gift.photoCaption}</figcaption></figure>
              <button className="button button-ink" onClick={() => openPresent('voice')}>拆下一份 <ArrowRight size={17} /></button>
            </>
          )}
          {panel === 'voice' && (
            <>
              <p className="dialog-prose">{gift.voiceMessage}</p>
              {gift.voiceAudio && <audio className="message-audio" controls src={gift.voiceAudio} />}
              <button className="button button-ink" onClick={() => openPresent('quiz')}>拆下一份 <ArrowRight size={17} /></button>
            </>
          )}
          {panel === 'quiz' && (
            <>
              <p className="dialog-prose">{gift.quiz.question}</p>
              <div className="answers">
                {gift.quiz.options.map((option, index) => (
                  <button className="answer" key={option} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{option}</button>
                ))}
              </div>
              {answer !== null && <p aria-live="polite">{answer === gift.quiz.answer ? gift.quiz.success : '再猜一次。'}</p>}
              {answer === gift.quiz.answer && <button className="button button-ink" onClick={openRoom}><Star size={17} /> 一起点亮星星</button>}
            </>
          )}
          {panel === 'room' && (
            <div className="room-panel">
              <div className="room-stars" aria-hidden="true">
                <Star className={room.mine ? 'lit' : ''} />
                <Star className={room.theirs ? 'lit' : ''} />
              </div>
              {(room.status === 'idle' || room.status === 'error') && (
                <>
                  <p>{inviteId ? '加入对方的房间。你们各点亮一颗星，就可以拆开最后一封信。' : '创建房间以后，把邀请链接发给对方。你们各点亮一颗星，就可以一起拆开最后一封信。'}</p>
                  <button className="button button-ink" onClick={() => { setCopied(false); void connect(inviteId || undefined); }}><Star size={17} /> {inviteId ? '加入房间' : '创建房间'}</button>
                </>
              )}
              {room.status === 'starting' && <p role="status">正在连接房间…</p>}
              {room.status === 'waiting' && <p role="status">邀请已准备好，等对方加入。</p>}
              {room.status === 'connected' && <p role="status">{complete ? '两颗星都亮了。' : room.mine ? '你的星星亮了，等对方点亮另一颗。' : room.theirs ? '对方已经点亮了星星，现在轮到你。' : '对方已加入。准备好就点亮你的星星。'}</p>}
              {room.status === 'error' && <p className="room-error" role="status">{room.message}</p>}
              {room.invite && (
                <div className="invite-actions">
                  <input aria-label="邀请链接" ref={inviteInput} readOnly value={room.invite} onClick={(event) => event.currentTarget.select()} />
                  <button className="button button-ink" onClick={copyInvite}>{copied ? <Check size={17} /> : <Link2 size={17} />}{copied ? '已复制' : '复制邀请'}</button>
                </div>
              )}
              {room.status === 'connected' && (
                <button className="button button-ink" onClick={light} disabled={room.mine}><Star size={17} /> 点亮我的星星</button>
              )}
              {(['starting', 'waiting', 'connected'] as const).some((status) => status === room.status) && (
                <button className="text-button room-leave" onClick={leave}>离开房间</button>
              )}
              {unlocked && <button className="text-button room-leave" onClick={() => setPanel('letter')}>打开信件</button>}
            </div>
          )}
          {panel === 'letter' && (
            <div className="letter">
              <Star className="letter-star" size={30} fill="currentColor" />
              <p>{gift.to}，</p>
              {gift.letter.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <p className="signature">{gift.from}</p>
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
}
