"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import type { OfficeController, OfficeObjectId } from "@/lib/officeScene";
import styles from "./OfficeExperience.module.css";

const objects: { id: OfficeObjectId; name: string; title: string; description: string; action: string; href?: string; icon: string }[] = [
  { id: "desk", name: "Bàn làm việc", title: "Nơi ý tưởng thành sản phẩm.", description: "Từ giao diện React, hệ thống Go đến những thử nghiệm AI. Hai màn hình, nhiều dòng code và luôn có một điều mới để xây dựng.", action: "Khám phá dự án", href: "/#projects", icon: "monitor" },
  { id: "shelf", name: "Kệ cảm hứng", title: "Luôn dành chỗ cho điều mới.", description: "Một góc dành cho kiến thức, những bản phác thảo và sự tò mò. Đó cũng là cách Tuấn tiếp cận công nghệ: học, thử nghiệm rồi làm cho tốt hơn.", action: "Một chút về Tuấn", href: "/#about", icon: "book" },
  { id: "plant", name: "Góc xanh", title: "Chậm lại một nhịp.", description: "Rời mắt khỏi màn hình và để một chút màu xanh cân bằng ngày làm việc. Một khoảng nghỉ nhỏ trước khi quay lại với ý tưởng tiếp theo.", action: "Ngắm toàn cảnh", icon: "plant" },
  { id: "lamp", name: "Đèn bàn", title: "Một chút ấm áp cho buổi tối.", description: "Khi thành phố lên đèn, góc làm việc có một bầu không khí khác. Thử bật đèn bàn và chuyển sang ban đêm để cảm nhận sự thay đổi.", action: "Tắt đèn bàn", icon: "sun" },
  { id: "coffee", name: "Tách cà phê", title: "Nghỉ một chút, rồi tiếp tục.", description: "Một tách cà phê nóng, một khoảng lặng vừa đủ. Nếu bạn cũng có một ý tưởng đang ấp ủ, hãy cùng trò chuyện.", action: "Kết nối với Tuấn", href: "/#contact", icon: "coffee" },
];

function Icon({ name, className }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    back: <><path d="m9 6-6 6 6 6M3 12h18" /></>,
    monitor: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4m-4-12 2 2-2 2m5 0h3" /></>,
    book: <><path d="M12 6v15M3 3c4-1 7 0 9 3 2-3 5-4 9-3v15c-4-1-7 0-9 3-2-3-5-4-9-3Z" /></>,
    plant: <><path d="M9 21h6l2-7H7l2 7Zm3-7V8m0 2C6 11 4 7 5 3c5 0 8 2 7 7Zm0 2c0-6 3-9 8-8 0 5-2 8-8 8Z" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    moon: <path d="M20.7 13A9 9 0 0 1 11 3.3 9 9 0 1 0 20.7 13Z" />,
    coffee: <><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm13 1h2a3 3 0 1 1 0 6h-2M7 3v2m4-3v3m4-2v2" /></>,
    rotate: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6.1 7a7 7 0 0 1 11.6-1L20 9M4 15l2.3 3A7 7 0 0 0 18 17" /></>,
    reset: <><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6" /><path d="M12 7v5l3 2" /></>,
    expand: <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    pause: <><path d="M8 5v14M16 5v14" /></>,
    play: <path d="m8 4 12 8-12 8V4Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    hand: <><path d="M8 12V6a2 2 0 0 1 4 0v6m0-5a2 2 0 0 1 4 0v5m0-3a2 2 0 0 1 4 0v6c0 4-3 7-7 7-3 0-5-2-6-4l-4-6a2 2 0 0 1 3-2l2 2Z" /></>,
    cube: <><path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10 9-5M12 13 3 8m9 5v9M7.5 5.5l9 5" /></>,
  };
  return <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.cube}</svg>;
}

function RoomPreview() {
  return (
    <svg className={styles.preview} viewBox="0 0 640 480" aria-hidden="true">
      <path d="m90 300 245 137 230-134-244-139Z" fill="#7f6951" />
      <path d="M90 300V115l231 134v186Z" fill="#799698" />
      <path d="M321 435V249l244-135v189Z" fill="#527a82" />
      <path d="m90 115 231 134 244-135-244-134Z" fill="none" />
      <path d="m90 300 231 135 244-132-244-134Z" fill="#cda77e" />
      <path d="m113 151 87 50v88l-87-51Z" fill="#c4e0dc" stroke="#f3e7cb" strokeWidth="8" />
      <path d="m218 270 166 96 110-63-166-97Z" fill="#e6bd87" />
      <path d="M230 279v73m142 10v49m108-103v55" stroke="#2c3b40" strokeWidth="10" />
      <path d="m298 231 75 42v59l-75-43Z" fill="#202f38" />
      <path d="m305 240 61 35v42l-61-34Z" fill="#6bb9b1" />
      <path d="m441 350 28 16 27-16v36l-27 16-28-16Z" fill="#e4d9bf" />
      <path d="M469 349v-65m0 42c-41-3-40-32-34-38 30-1 36 15 34 38Zm0-17c-2-29 16-41 36-38 5 25-12 39-36 38Z" fill="#467e65" stroke="#467e65" strokeWidth="5" />
    </svg>
  );
}

export default function OfficeExperience() {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const controller = useRef<OfficeController | null>(null);
  const markerRefs = useRef<Partial<Record<OfficeObjectId, HTMLButtonElement | null>>>({});
  const [selected, setSelected] = useState<OfficeObjectId>("desk");
  const [time, setTime] = useState<"day" | "night">("day");
  const [lamp, setLamp] = useState(true);
  const [motion, setMotion] = useState(true);
  const [rotating, setRotating] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [notice, setNotice] = useState("");
  const detail = objects.find((object) => object.id === selected)!;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    setCanFullscreen(document.fullscreenEnabled);
    const onFullscreen = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      preference.removeEventListener("change", sync);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let scene: OfficeController | undefined;
    setReady(false);
    setFailed(false);
    import("@/lib/officeScene").then(({ createOfficeScene }) => {
      if (cancelled || !hostRef.current) return;
      scene = createOfficeScene(hostRef.current, {
        onReady: () => { if (!cancelled) setReady(true); },
        onSelect: (id) => { setSelected(id); scene?.focus(id); },
        onError: () => { if (!cancelled) { setFailed(true); setReady(false); } },
        onProject: (id, x, y, visible) => {
          const marker = markerRefs.current[id];
          if (!marker) return;
          marker.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
          marker.style.visibility = visible ? "visible" : "hidden";
        },
      });
      controller.current = scene;
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; scene?.dispose(); controller.current = null; };
  }, [retry]);

  useEffect(() => { controller.current?.setTime(time); }, [time, ready]);
  useEffect(() => { controller.current?.setLamp(lamp); }, [lamp, ready]);
  useEffect(() => { controller.current?.setMotion(motion); if (!motion) setRotating(false); }, [motion, ready]);
  useEffect(() => { controller.current?.setAutoRotate(rotating); }, [rotating, ready]);

  function select(id: OfficeObjectId) { setSelected(id); controller.current?.focus(id); }
  function reset() { controller.current?.reset(); setRotating(false); }

  function onSceneKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== hostRef.current) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "0", " "].includes(event.key)) {
      event.preventDefault();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") controller.current?.rotateBy(event.key === "ArrowLeft" ? -0.12 : 0.12);
      else if (["+", "=", "ArrowUp"].includes(event.key)) controller.current?.zoomBy(1.12);
      else if (["-", "ArrowDown"].includes(event.key)) controller.current?.zoomBy(1 / 1.12);
      else if (event.key === "0") reset();
      else if (motion) setRotating((value) => !value);
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stageRef.current?.requestFullscreen();
    } catch { setNotice("Chưa thể mở toàn màn hình. Bạn vẫn có thể xoay và khám phá căn phòng tại đây."); }
  }

  return (
    <main id="top" className={styles.office} data-motion={motion}>
      <div className={styles.page}>
        <div className={styles.intro}>
          <div>
            <Link href="/" className={styles.back}><Icon name="back" /> Về portfolio</Link>
            <h1>Văn phòng <span>3D.</span></h1>
          </div>
          <p>Một góc nhỏ, nhiều ý tưởng.<br />Ghé chơi và khám phá không gian làm việc của Tuấn.</p>
        </div>

        <div className={styles.experience}>
          <div className={styles.stage} ref={stageRef} data-ready={ready} data-time={time}>
            <div className={styles.stageTop}>
              <span className={styles.roomLabel}><Icon name="cube" /> Góc làm việc của Tuấn</span>
              <div className={styles.timeSwitch} role="group" aria-label="Ánh sáng căn phòng">
                <button type="button" aria-label="Ban ngày" title="Chuyển sang ban ngày" aria-pressed={time === "day"} onClick={() => setTime("day")}><Icon name="sun" /><span>Ban ngày</span></button>
                <button type="button" aria-label="Ban đêm" title="Chuyển sang ban đêm" aria-pressed={time === "night"} onClick={() => setTime("night")}><Icon name="moon" /><span>Ban đêm</span></button>
              </div>
            </div>

            <div ref={hostRef} className={styles.canvasHost} tabIndex={ready ? 0 : -1} role="group" aria-label="Văn phòng 3D tương tác" aria-describedby="office-instructions" onKeyDown={onSceneKey} />

            {(!ready || failed) && <div className={styles.loading} role="status">
              <RoomPreview />
              <strong>{failed ? "Căn phòng chưa thể hiển thị 3D." : "Đang mở cửa văn phòng..."}</strong>
              <p>{failed ? "Thử tải lại không gian hoặc khám phá từng góc qua danh sách bên cạnh." : "Chờ một chút, mọi thứ sắp sẵn sàng."}</p>
              {failed && <button type="button" className={styles.retry} onClick={() => setRetry((value) => value + 1)}>Thử lại</button>}
            </div>}

            {ready && <div className={styles.markers}>
              {objects.filter((object) => ["desk", "shelf", "plant"].includes(object.id)).map((object) => <button type="button" key={object.id} ref={(node) => { markerRefs.current[object.id] = node; }} className={styles.marker} aria-label={`Khám phá ${object.name.toLowerCase()}`} aria-pressed={selected === object.id} onClick={() => select(object.id)}><span className={styles.markerDot} /><span className={styles.markerLabel}>{object.name}</span></button>)}
            </div>}

            <div className={styles.sceneBottom}>
              <span className={styles.sceneHint}><Icon name="hand" /><span>Kéo để xoay <span className={styles.hintDot}>·</span> Cuộn để phóng to</span></span>
              <div className={styles.toolbar} role="group" aria-label="Điều khiển không gian 3D">
                <button type="button" title="Thu nhỏ (-)" aria-label="Thu nhỏ" disabled={!ready} onClick={() => controller.current?.zoomBy(1 / 1.18)}><Icon name="minus" /></button>
                <button type="button" title="Phóng to (+)" aria-label="Phóng to" disabled={!ready} onClick={() => controller.current?.zoomBy(1.18)}><Icon name="plus" /></button>
                <span className={styles.toolbarDivider} />
                <button type="button" title={rotating ? "Dừng xoay tự động" : "Xoay tự động"} aria-label={rotating ? "Dừng xoay tự động" : "Xoay tự động"} aria-pressed={rotating} disabled={!ready || !motion} onClick={() => setRotating((value) => !value)}><Icon name="rotate" /></button>
                <button type="button" title="Về góc nhìn ban đầu (0)" aria-label="Về góc nhìn ban đầu" disabled={!ready} onClick={reset}><Icon name="reset" /></button>
                {canFullscreen && <button type="button" title={fullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"} aria-label={fullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"} disabled={!ready} onClick={toggleFullscreen}><Icon name={fullscreen ? "close" : "expand"} /></button>}
              </div>
            </div>
          </div>

          <aside className={styles.explorer} aria-label="Khám phá đồ vật trong văn phòng">
            <div className={styles.explorerHead}><h2>Mời bạn ghé chơi.</h2><p>Chọn một đồ vật, mở một câu chuyện.</p></div>
            <div className={styles.objectList} role="group" aria-label="Các góc trong phòng">
              {objects.map((object) => <button key={object.id} type="button" aria-pressed={selected === object.id} className={styles.object} onClick={() => select(object.id)}><Icon name={object.icon} /><span>{object.name}</span><Icon name="arrow" className={styles.objectArrow} /></button>)}
            </div>
            <div className={styles.detail} key={selected}>
              <span className={styles.detailIcon}><Icon name={detail.icon} /></span>
              <h3>{detail.title}</h3>
              <p>{detail.description}</p>
              {detail.href ? <Link href={detail.href} className={styles.detailAction}>{detail.action}<Icon name="arrow" /></Link> : <button type="button" className={styles.detailAction} onClick={() => selected === "lamp" ? setLamp((value) => !value) : reset()}>{selected === "lamp" ? (lamp ? "Tắt đèn bàn" : "Bật đèn bàn") : detail.action}<Icon name={selected === "lamp" ? "sun" : "arrow"} /></button>}
            </div>
            <button type="button" className={styles.motionToggle} aria-pressed={motion} onClick={() => setMotion((value) => !value)}><Icon name={motion ? "pause" : "play"} /><span>{motion ? "Tạm dừng hiệu ứng" : "Bật hiệu ứng chuyển động"}</span></button>
          </aside>
        </div>

        <div className={styles.footnote}>
          <p><span className={styles.statusDot} /> Một không gian ảo, một chút cá tính thật.</p>
          <p id="office-instructions">Chạm hoặc nhấp để khám phá. <span>Phím ← → để xoay, + / − để thu phóng, 0 để về toàn cảnh.</span></p>
        </div>
        {notice && <p className={styles.notice} role="status">{notice}</p>}
      </div>
    </main>
  );
}
