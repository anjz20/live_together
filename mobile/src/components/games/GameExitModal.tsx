import React from 'react';
import { Sheet } from '../ui/Sheet';
import { GameButton } from './GameButton';

interface Props {
  visible: boolean;
  partnerName: string;
  onStay: () => void;
  onLeave: () => void;
  onEnd: () => void;
}

export const GameExitModal: React.FC<Props> = ({ visible, partnerName, onStay, onLeave, onEnd }) => (
  <Sheet visible={visible} title="Leaving the game?" subtitle={`Every move is saved. The clock waits until you and ${partnerName} are both back.`} onClose={onStay}>
    <GameButton title="Keep playing" onPress={onStay} />
    <GameButton title="Come back later" variant="soft" onPress={onLeave} />
    <GameButton title="End this game for both" variant="ghost" onPress={onEnd} />
  </Sheet>
);
