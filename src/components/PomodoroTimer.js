import { Timer, Coffee, VolumeX, CloudRain, Music2, Flame, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';

function PomodoroTimer() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isWorkMode, setIsWorkMode] = useState(true);
  const [streak, setStreak] = useState(0);
  const [ambientSound, setAmbientSound] = useState('none'); // 'none' | 'rain' | 'lofi'

  // Refs for tracking interval and audio context
  const timerInterval = useRef(null);
  const audioCtxRef = useRef(null);
  const rainSourceRef = useRef(null);
  const lofiIntervalRef = useRef(null);

  // Load streak from localStorage on mount
  useEffect(() => {
    const savedStreak = localStorage.getItem('study_streak');
    if (savedStreak) {
      setStreak(parseInt(savedStreak, 10));
    }
  }, []);

  // Timer Tick Logic
  useEffect(() => {
    if (isActive) {
      timerInterval.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (seconds === 0) {
          if (minutes === 0) {
            // Timer finished
            handleTimerComplete();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else {
      clearInterval(timerInterval.current);
    }

    return () => clearInterval(timerInterval.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, minutes, seconds]);

  // Handle ambient sound transitions
  useEffect(() => {
    stopAllAmbientSounds();

    if (ambientSound === 'rain') {
      startRainSynthesis();
    } else if (ambientSound === 'lofi') {
      startLofiSynthesis();
    }

    return () => stopAllAmbientSounds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambientSound]);

  const handleTimerComplete = () => {
    setIsActive(false);
    playAlarmSound();

    if (isWorkMode) {
      // Completed a work session
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      localStorage.setItem('study_streak', nextStreak);
      alert('Great job! Work session completed. Time to take a break!');

      // Toggle to break mode
      setIsWorkMode(false);
      setMinutes(5);
      setSeconds(0);
    } else {
      // Completed a break session
      alert('Break is over! Time to focus.');
      setIsWorkMode(true);
      setMinutes(25);
      setSeconds(0);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setMinutes(isWorkMode ? 25 : 5);
    setSeconds(0);
  };

  const switchMode = (workMode) => {
    setIsActive(false);
    setIsWorkMode(workMode);
    setMinutes(workMode ? 25 : 5);
    setSeconds(0);
  };

  // Helper to speed up timer for testing/demo
  const fastForward = () => {
    setMinutes(0);
    setSeconds(2);
  };

  // Audio Synthesizer functions using Web Audio API
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const stopAllAmbientSounds = () => {
    // Stop rain node
    if (rainSourceRef.current) {
      try {
        rainSourceRef.current.stop();
      } catch (e) {}
      rainSourceRef.current = null;
    }
    // Stop lofi intervals
    if (lofiIntervalRef.current) {
      clearInterval(lofiIntervalRef.current);
      lofiIntervalRef.current = null;
    }
  };

  const startRainSynthesis = () => {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 2; // 2 seconds of noise
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    // Fill buffer with white noise
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter to make it sound like rain (low-pass + bandpass combination)
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500; // Calming frequency
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.value = 0.25; // Soft background volume

    // Connect nodes
    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    whiteNoise.start(0);
    rainSourceRef.current = whiteNoise;
  };

  const startLofiSynthesis = () => {
    const ctx = getAudioContext();

    // Function to play a soft periodic note
    const playLofiNote = () => {
      if (!ctx || ctx.state === 'suspended') return;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filterNode = ctx.createBiquadFilter();

      // Warm triangle wave sounds like an analog synth
      osc.type = 'triangle';

      // Random warm chord note from Pentatonic Scale (C3, E3, G3, A3, C4)
      const pentatonic = [130.81, 164.81, 196.00, 220.00, 261.63];
      const randomNote = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      osc.frequency.value = randomNote;

      filterNode.type = 'lowpass';
      filterNode.frequency.value = 400; // Mellow, warm filter

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      // Soft attack, slow decay
      gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.5);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.5);

      osc.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 5);
    };

    // Play initial note and repeat every 5 seconds
    playLofiNote();
    lofiIntervalRef.current = setInterval(playLofiNote, 5000);
  };

  const playAlarmSound = () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 note
      osc.frequency.exponentialRampToValueAtTime(880.00, ctx.currentTime + 0.3); // Ramp to A5

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1);
    } catch (e) {
      console.warn('Audio alarm synthesis failed', e);
    }
  };

  return (
    <div className="glass-panel p-4 text-center">
      {/* Mode Switches */}
      <div className="d-flex justify-content-center gap-2 mb-3">
        <button
          className={`btn btn-sm px-3 rounded-pill fw-bold ${isWorkMode ? 'btn-success text-white' : 'btn-outline-secondary'}`}
          onClick={() => switchMode(true)}
          style={{ fontSize: '0.75rem' }}
        >
          <Timer /> Work
        </button>
        <button
          className={`btn btn-sm px-3 rounded-pill fw-bold ${!isWorkMode ? 'btn-success text-white' : 'btn-outline-secondary'}`}
          onClick={() => switchMode(false)}
          style={{ fontSize: '0.75rem' }}
        >
          <Coffee /> Break
        </button>
      </div>

      {/* Timer Circle/Display */}
      <div className="clock-face" data-running={isActive} style={{ '--remaining': ((minutes * 60 + seconds) / (isWorkMode ? 1500 : 300)) * 360 + 'deg' }}>
        <h1 className="display-3 fw-bold text-dark m-0" style={{ letterSpacing: '-0.05em' }}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </h1>
        <p className="text-secondary small fw-bold mt-1 text-uppercase" style={{ letterSpacing: '0.05em' }}>
          {isWorkMode ? 'Focus Period' : 'Rest Break'}
        </p>
      </div>

      {/* Controls */}
      <div className="d-flex justify-content-center align-items-center gap-3 mb-4">
        <button
          className="btn btn-primary-custom px-4"
          onClick={toggleTimer}
        >
          {isActive ? <><Pause /> Pause</> : <><Play /> Start</>}
        </button>
        <button
          className="btn btn-outline-secondary rounded-pill btn-sm px-3 fw-bold"
          onClick={resetTimer}
          style={{ fontSize: '0.75rem' }}
        >
          <RotateCcw /> Reset
        </button>
        {/* Shorten the current session */}
        <button
          className="btn btn-link text-secondary p-0 border-0 demo-finish"
          onClick={fastForward}
          title="Skip to the last two seconds"
          style={{ fontSize: '10px', textDecoration: 'none' }}
        >
          <SkipForward /> Skip
        </button>
      </div>

      {/* Ambient Noise Synthesizer Selector */}
      <div className="border-top pt-3 border-secondary border-opacity-10">
        <span className="text-secondary small fw-bold d-block mb-2 text-uppercase" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
          Ambient Focus Sounds
        </span>
        <div className="d-flex justify-content-center gap-2">
          <button
            className={`btn btn-sm py-1 px-2 rounded ${ambientSound === 'none' ? 'bg-secondary bg-opacity-25 text-dark fw-bold' : 'btn-light text-secondary'}`}
            onClick={() => setAmbientSound('none')}
            style={{ fontSize: '0.7rem' }}
          >
            <VolumeX /> Off
          </button>
          <button
            className={`btn btn-sm py-1 px-2 rounded ${ambientSound === 'rain' ? 'bg-success bg-opacity-25 text-success fw-bold' : 'btn-light text-secondary'}`}
            onClick={() => setAmbientSound('rain')}
            style={{ fontSize: '0.7rem' }}
          >
            <CloudRain /> Rain
          </button>
          <button
            className={`btn btn-sm py-1 px-2 rounded ${ambientSound === 'lofi' ? 'bg-success bg-opacity-25 text-success fw-bold' : 'btn-light text-secondary'}`}
            onClick={() => setAmbientSound('lofi')}
            style={{ fontSize: '0.7rem' }}
          >
            <Music2 /> Lofi
          </button>
        </div>
      </div>

      {/* Study Streak Banner */}
      <div className="mt-3 bg-light rounded-pill py-2 px-3 d-inline-flex align-items-center gap-2" style={{ border: '1px solid rgba(42, 52, 57, 0.08)' }}>
        <Flame size={18} />
        <span className="fw-bold small text-dark" style={{ letterSpacing: '-0.02em' }}>
          Study Streak: {streak} {streak === 1 ? 'session' : 'sessions'}
        </span>
      </div>
    </div>
  );
}

export default PomodoroTimer;
