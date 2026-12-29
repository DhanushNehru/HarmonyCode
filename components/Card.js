import { useState, useRef, useEffect } from 'react';

import { COLOR_PALETTE } from '../constants/colors.js';

import { Slider } from '@mui/material';

const Card = ({ title, Icon, onPlayStateChange, singleMode, playingCard, handlePlay, isPlayingGlobal }) => {
  const [volume, setVolume] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const audioRef = useRef(null);

  const active = singleMode ? playingCard === title : isPlaying;

  const stop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    onPlayStateChange(false);
  };

  // Start playback. This has to run inside the click handler: iOS Safari and
  // mobile Chrome only let audio start from a user gesture, so a play() call
  // made later from an effect is blocked and the card looks broken.
  const start = () => {
    const audio = audioRef.current;
    if (!audio || unavailable) return;

    setIsPlaying(true);
    onPlayStateChange(true);

    const played = audio.play();
    if (played && typeof played.then === 'function') {
      played.catch((error) => {
        // Blocked by the browser, or the file could not be decoded.
        console.warn(`Could not play "${title}":`, error);
        setIsPlaying(false);
        onPlayStateChange(false);
        if (singleMode) {
          handlePlay(null);
        }
      });
    }
  };

  useEffect(() => {
    const handleStopAll = () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      onPlayStateChange(false);
    };

    window.addEventListener('stopAllSounds', handleStopAll);

    return () => {
      window.removeEventListener('stopAllSounds', handleStopAll);
    };
  }, [onPlayStateChange]);

  // Single mode: pause every card that is not the selected one, and make sure
  // the selected card is playing. The click handler already started it inside
  // the user gesture; this only recovers if the element was replaced by a
  // re-render.
  useEffect(() => {
    const audio = audioRef.current;
    if (!singleMode || !audio) return;

    if (playingCard !== title) {
      audio.pause();
      return;
    }

    if (audio.paused && !unavailable) {
      const played = audio.play();
      if (played && typeof played.then === 'function') {
        played.catch(() => {});
      }
    }
  }, [playingCard, singleMode, title, unavailable]);

  // function to generate random color
  const getRandomColor = () => {
    const randomIndex = Math.floor(Math.random() * COLOR_PALETTE.length);
    return COLOR_PALETTE[randomIndex];
  };

  // invoking random color function
  const randomColor = getRandomColor();

  // Create a state variable to track hover state
  const [isHovered, setIsHovered] = useState(false);

  const glowEffectStyles = {
    boxShadow: isHovered
      ? `0 0 10px 5px ${randomColor}, 0 0 10px 5px ${randomColor}`
      : 'none',
    transition: 'all 0.2s ease-in-out',
  };

  const changeVolume = (event) => {
    const nextVolume = event.target.value / 100;
    setVolume(nextVolume);
    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
    }
  };

  const startStopSound = () => {
    if (unavailable) return;

    if (singleMode) {
      if (playingCard === title) {
        stop();
        handlePlay(null);
      } else {
        handlePlay(title);
        start();
      }
      return;
    }

    if (isPlaying) {
      stop();
    } else {
      start();
    }
  };

  const getSrc = (title) => {
    return '/sounds/' + title.toLowerCase().replace(/\s+/g, '_') + '.mp3';
  };

  return (
    <div
      className={`relative bg-white p-4 rounded-2xl w-[240px] h-[220px] shadow-lg hover:shadow-2xl hover:bg-gradient-to-br hover:from-gray-50 hover:to-gray-100 hover:translate-y-[-4px] hover:scale-105 cursor-pointer transition-all duration-300 ease-out flex flex-col space-y-4 dark:bg-[#252424] hover:dark:bg-gradient-to-br hover:dark:from-gray-800 hover:dark:to-gray-900 ${
        active && 'border-4 border-blue-500 ring-4 ring-blue-200 dark:ring-blue-800'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={glowEffectStyles}
    >
      <div onClick={startStopSound} className="h-full">
        <h3
          className="text-gray-600 dark:text-gray-200 font-semibold text-lg"
          style={{
            transition: 'all 0.3s ease-in-out',
            color: isHovered ? randomColor : undefined,
            textShadow: isHovered ? `0 0 10px ${randomColor}40` : 'none',
          }}
        >
          {title}
        </h3>

        <Icon
          className="text-gray-500 w-full h-1/2 mt-4 transition-all duration-300 ease-out"
          style={{
            color: isHovered ? randomColor : undefined,
            transform: isHovered ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)',
            filter: isHovered ? `drop-shadow(0 0 8px ${randomColor}60)` : 'none',
          }}
        />

        {unavailable && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">No audio yet</p>
        )}
      </div>

      {active && !unavailable && (
        <div className="absolute bottom-0 left-0 right-0 bg-[whitesmoke] rounded-b-2xl flex items-center justify-center p-2 dark:bg-[#1a1a1a]">
          <Slider
            aria-label="Volume"
            value={volume * 100}
            onChange={changeVolume}
            className="m-auto"
            style={{ width: '75%' }}
          />
        </div>
      )}

      <audio
        src={getSrc(title)}
        ref={audioRef}
        loop
        preload="metadata"
        className="hidden"
        onError={() => {
          setUnavailable(true);
          setIsPlaying(false);
          onPlayStateChange(false);
        }}
      ></audio>
    </div>
  );
};

export default Card;
