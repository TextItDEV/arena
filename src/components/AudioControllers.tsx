import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { AudioModule, useAudioPlayer } from 'expo-audio';

import type { AudioClip } from '../data/types';
import { colors } from '../theme';

const RINGTONE_ASSET = require('../../assets/audio/ringtone.wav');

export function RingtoneController({ playing }: { playing: boolean }) {
  const player = useAudioPlayer(RINGTONE_ASSET);

  useEffect(() => {
    void AudioModule.setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  useEffect(() => {
    player.loop = true;
    player.volume = 0.35;
    if (playing) {
      player.play();
    } else {
      player.pause();
    }
    return () => player.pause();
  }, [player, playing]);

  return null;
}

export function SantaClipPlayer({ clip, autoPlay = false, muted = false }: { clip: AudioClip; autoPlay?: boolean; muted?: boolean }) {
  const player = useAudioPlayer(clip.asset);

  useEffect(() => {
    void AudioModule.setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
    player.loop = false;
    player.volume = muted ? 0 : 1;
    if (autoPlay) player.play();
    return () => player.pause();
  }, [player, autoPlay, muted]);

  return (
    <View accessible accessibilityLabel={`${clip.title}, bundled Santa audio clip`}>
      <Text style={{ position: 'absolute', width: 1, height: 1, opacity: 0, color: colors.ink }}>{clip.title}</Text>
    </View>
  );
}

