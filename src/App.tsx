import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import "./App.css";

const HLS_URL = "https://mandu.wloghub.com/mandu/index.m3u8";

function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = HLS_URL;
      video.play().catch(() => {
        setStatus("자동 재생이 차단되었습니다. 재생 버튼을 눌러주세요.");
      });
      setStatus("playing");
      return;
    }

    if (Hls.isSupported()) {
      hls = new Hls({
        lowLatencyMode: false,

        // 모바일 안정성 우선 설정
        liveSyncDuration: 6,
        liveMaxLatencyDuration: 20,
        maxBufferLength: 20,
        maxMaxBufferLength: 40,
        backBufferLength: 10,

        // 네트워크 재시도
        manifestLoadingMaxRetry: 10,
        levelLoadingMaxRetry: 10,
        fragLoadingMaxRetry: 10,
      });

      hls.loadSource(HLS_URL);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setStatus("playing");
        video.play().catch(() => {
          setStatus("자동 재생이 차단되었습니다. 재생 버튼을 눌러주세요.");
        });
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        console.error("HLS error:", data);

        if (data.fatal) {
          setStatus("스트림 오류 발생. 다시 연결 중...");

          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls?.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls?.recoverMediaError();
          } else {
            hls?.destroy();
          }
        }
      });
    } else {
      setStatus("이 브라우저는 HLS 재생을 지원하지 않습니다.");
    }

    return () => {
      hls?.destroy();
    };
  }, []);

  return (
    <main className="page">
      <section className="card">
        <h1>만두 캠</h1>

        <video
          ref={videoRef}
          className="video"
          controls
          autoPlay
          muted
          playsInline
        />

        <p className="status">{status}</p>

        <button
          onClick={() => {
            videoRef.current?.play();
          }}
        >
          재생
        </button>
      </section>
    </main>
  );
}

export default App;