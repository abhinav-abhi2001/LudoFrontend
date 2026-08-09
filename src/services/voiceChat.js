import { socket } from './socket';

class VoiceChatService {
  constructor() {
    this.localStream = null;
    this.peerConnections = new Map(); // socketId -> RTCPeerConnection
    this.remoteAudioElements = new Map(); // socketId -> HTMLAudioElement
    this.isMuted = true; // Mic off by default until enabled
    this.isDeafened = false;
    this.roomCode = null;
    this.audioContext = null;
    this.analyser = null;
    this.speechInterval = null;
    this.isSpeaking = false;

    this.rtcConfig = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };
  }

  // Initialize WebRTC Voice Chat for current room
  async joinVoice(roomCode) {
    this.roomCode = roomCode;
    this.setupSocketListeners();

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false
      });

      // Start muted by default
      this.setMicMuted(true);

      // Start audio volume analyzer for active speech detection
      this.setupSpeechDetector();

      // Broadcast join event to room
      socket.emit('voice_join', { roomCode });
      return { success: true };
    } catch (err) {
      console.warn('Microphone access denied or error:', err.message);
      return { success: false, error: 'Microphone permission denied' };
    }
  }

  setupSocketListeners() {
    socket.off('voice_user_joined');
    socket.off('voice_offer');
    socket.off('voice_answer');
    socket.off('voice_ice_candidate');
    socket.off('voice_user_left');

    // When another peer joins voice in room, initiate WebRTC offer
    socket.on('voice_user_joined', async ({ socketId }) => {
      console.log('🎙️ Peer joined voice:', socketId);
      await this.createPeerConnection(socketId, true);
    });

    // Receive Offer
    socket.on('voice_offer', async ({ senderId, offer }) => {
      console.log('🎙️ Received voice offer from:', senderId);
      const pc = await this.createPeerConnection(senderId, false);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit('voice_answer', {
        targetId: senderId,
        answer
      });
    });

    // Receive Answer
    socket.on('voice_answer', async ({ senderId, answer }) => {
      console.log('🎙️ Received voice answer from:', senderId);
      const pc = this.peerConnections.get(senderId);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    // Receive ICE candidate
    socket.on('voice_ice_candidate', async ({ senderId, candidate }) => {
      const pc = this.peerConnections.get(senderId);
      if (pc && candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.warn('Error adding ICE candidate:', e);
        }
      }
    });

    // Peer Left
    socket.on('voice_user_left', ({ socketId }) => {
      this.removePeer(socketId);
    });
  }

  async createPeerConnection(peerId, isInitiator) {
    if (this.peerConnections.has(peerId)) {
      return this.peerConnections.get(peerId);
    }

    const pc = new RTCPeerConnection(this.rtcConfig);
    this.peerConnections.set(peerId, pc);

    // Add local audio tracks if stream exists
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream);
      });
    }

    // Handle ICE Candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('voice_ice_candidate', {
          targetId: peerId,
          candidate: event.candidate
        });
      }
    };

    // Receive Remote Track
    pc.ontrack = (event) => {
      console.log('🔊 Received remote voice track from:', peerId);
      let audio = this.remoteAudioElements.get(peerId);
      if (!audio) {
        audio = new Audio();
        audio.autoplay = true;
        audio.muted = this.isDeafened;
        this.remoteAudioElements.set(peerId, audio);
      }
      audio.srcObject = event.streams[0];
    };

    // Handle Connection State
    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'closed') {
        this.removePeer(peerId);
      }
    };

    // If initiator, create and send Offer
    if (isInitiator) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('voice_offer', {
        targetId: peerId,
        offer
      });
    }

    return pc;
  }

  removePeer(peerId) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(peerId);
    }
    const audio = this.remoteAudioElements.get(peerId);
    if (audio) {
      audio.srcObject = null;
      this.remoteAudioElements.delete(peerId);
    }
  }

  // Toggle Microphone Mute/Unmute
  toggleMic() {
    this.isMuted = !this.isMuted;
    this.setMicMuted(this.isMuted);

    socket.emit('voice_status_change', {
      roomCode: this.roomCode,
      isMuted: this.isMuted,
      isSpeaking: false
    });

    return this.isMuted;
  }

  setMicMuted(muted) {
    this.isMuted = muted;
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = !muted;
      });
    }
  }

  // Toggle Deafen / Speaker Sound
  toggleDeafen() {
    this.isDeafened = !this.isDeafened;
    this.remoteAudioElements.forEach(audio => {
      audio.muted = this.isDeafened;
    });
    return this.isDeafened;
  }

  // Detect active speech volume for glowing mic ring UI
  setupSpeechDetector() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx || !this.localStream) return;
      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(this.localStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      this.speechInterval = setInterval(() => {
        if (this.isMuted || !this.analyser) {
          if (this.isSpeaking) {
            this.isSpeaking = false;
            socket.emit('voice_status_change', { roomCode: this.roomCode, isSpeaking: false });
          }
          return;
        }

        this.analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;

        const speakingNow = average > 25; // Volume threshold
        if (speakingNow !== this.isSpeaking) {
          this.isSpeaking = speakingNow;
          socket.emit('voice_status_change', { roomCode: this.roomCode, isSpeaking: speakingNow });
        }
      }, 300);
    } catch (e) {
      console.warn('Speech detector error:', e);
    }
  }

  // Clean up voice connection
  leaveVoice() {
    if (this.speechInterval) clearInterval(this.speechInterval);
    if (this.audioContext) this.audioContext.close();

    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    this.remoteAudioElements.forEach(a => a.srcObject = null);
    this.remoteAudioElements.clear();

    if (this.localStream) {
      this.localStream.getTracks().forEach(t => t.stop());
      this.localStream = null;
    }
    this.isMuted = true;
    this.isDeafened = false;
  }
}

export const voiceChat = new VoiceChatService();
