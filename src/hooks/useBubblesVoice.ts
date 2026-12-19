// src/hooks/useBubblesVoice.ts

import { useState, useRef, useEffect } from 'react';
import { AudioStreamManager } from '../services/audioStream';
import { BUBBLES_DEVELOPER_SYSTEM_PROMPT } from '../config/agentSystemPrompt';

export function useBubblesVoice() {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  const wsRef = useRef<WebSocket | null>(null);
  const audioManager = useRef(new AudioStreamManager());

  const startVoiceSession = async () => {
    // 1. Open WebSocket stream (connect to your backend proxy or Live API gateway)
    const wsUrl = `wss://your-backend-api.com/api/bubbles-live-stream`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      
      // Send initial setup frame with system prompt
      ws.send(JSON.stringify({
        setup: {
          systemInstruction: BUBBLES_DEVELOPER_SYSTEM_PROMPT,
          generationConfig: {
            responseModalities: ["AUDIO", "TEXT"]
          }
        }
      }));

      // Start recording and sending mic chunks
      audioManager.current.startRecording((base64Audio) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            realtimeInput: {
              mediaChunks: [{ mimeType: "audio/pcm;rate=16000", data: base64Audio }]
            }
          }));
        }
      });
    };

    ws.onmessage = (event) => {
      const response = JSON.parse(event.data);

      // Handle Barge-In: user started speaking while model was outputting
      if (response.interrupted) {
        audioManager.current.stopPlayback();
        setIsSpeaking(false);
        return;
      }

      // Handle Audio Output from Bubbles
      if (response.audioChunk) {
        setIsSpeaking(true);
        audioManager.current.playAudioChunk(response.audioChunk);
      }

      // Handle Transcript updates
      if (response.textDelta) {
        setTranscript((prev) => prev + response.textDelta);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setIsSpeaking(false);
      audioManager.current.stopRecording();
    };
  };

  const stopVoiceSession = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    audioManager.current.stopRecording();
    audioManager.current.stopPlayback();
    setIsConnected(false);
  };

  return {
    isConnected,
    isSpeaking,
    transcript,
    startVoiceSession,
    stopVoiceSession,
  };
}