import { useCallback, useEffect, useRef, useState } from 'react';

function getProjectTracks(project) {
  if (!project || !project.audio) return [];
  if (Array.isArray(project.audio.playlist) && project.audio.playlist.length > 0) {
    return project.audio.playlist;
  }
  if (project.audio.url) {
    return [
      {
        title: project.audio.title || project.title,
        artist: project.audio.artist || 'Artiste inconnu',
        url: project.audio.url,
      },
    ];
  }
  return [];
}

export function useAudioPlaylist(
  selectedProject,
  isReady = false,
  initialVolume = 0.75,
  onBeforePlay = null
) {
  const audioRef = useRef(null);
  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const hasAutoPlayedRef = useRef(false);

  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(initialVolume);
  const [hasError, setHasError] = useState(false);

  const playSafe = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;

    if (typeof onBeforePlay === 'function') {
      onBeforePlay();
    }

    const promise = audio.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [onBeforePlay]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, volume));
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    hasAutoPlayedRef.current = false;

    const tracks = getProjectTracks(selectedProject);
    setPlaylist(tracks);
    setCurrentIndex(0);
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);

    if (!selectedProject || tracks.length === 0) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      return;
    }

    audio.src = tracks[0].url;
    audio.currentTime = 0;
    audio.load();
    setIsPlaying(false);
  }, [selectedProject]);

  useEffect(() => {
    if (
      isReady &&
      selectedProject &&
      playlist.length > 0 &&
      !hasAutoPlayedRef.current
    ) {
      hasAutoPlayedRef.current = true;
      playSafe();
    }
  }, [isReady, selectedProject, playlist, playSafe]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setHasError(false);
    };
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setHasError(true);
      setIsPlaying(false);
    };
    const onEnded = () => {
      setCurrentIndex((prev) => {
        if (prev + 1 < playlist.length) {
          const nextIdx = prev + 1;
          audio.src = playlist[nextIdx].url;
          audio.currentTime = 0;
          audio.load();
          playSafe();
          return nextIdx;
        }
        setIsPlaying(false);
        return prev;
      });
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, [playlist, playSafe]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src || hasError) return;
    if (audio.paused) {
      playSafe();
    } else {
      audio.pause();
    }
  }, [hasError, playSafe]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || 0, seconds));
    setCurrentTime(audio.currentTime);
  }, []);

  const playTrackAt = useCallback(
    (index) => {
      const audio = audioRef.current;
      if (!audio || index < 0 || index >= playlist.length) return;
      setHasError(false);
      setCurrentIndex(index);
      setCurrentTime(0);
      audio.src = playlist[index].url;
      audio.currentTime = 0;
      audio.load();
      playSafe();
    },
    [playlist, playSafe]
  );

  const nextTrack = useCallback(() => {
    if (playlist.length === 0) return;
    playTrackAt((currentIndex + 1) % playlist.length);
  }, [currentIndex, playlist, playTrackAt]);

  const prevTrack = useCallback(() => {
    if (playlist.length === 0) return;
    playTrackAt((currentIndex - 1 + playlist.length) % playlist.length);
  }, [currentIndex, playlist, playTrackAt]);

  const setVolume = useCallback((nextVol) => {
    setVolumeState(Math.max(0, Math.min(1, nextVol)));
  }, []);

  const currentTrack = playlist[currentIndex] || null;

  return {
    audioElement: audioRef.current,
    playlist,
    currentIndex,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    hasError,
    togglePlay,
    seekTo,
    setVolume,
    playTrackAt,
    nextTrack,
    prevTrack,
  };
}