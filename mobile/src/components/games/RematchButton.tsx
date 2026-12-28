import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { GradientButton } from '../ui/GradientButton';

interface Props {
  onPress: () => void;
  partnerName: string;
  iVoted: boolean;
  partnerVoted: boolean;
}

/** A rematch needs two yeses, so it says whose is missing. */
export const RematchButton: React.FC<Props> = ({ onPress, partnerName, iVoted, partnerVoted }) => (
  <GradientButton
    title={iVoted ? `Waiting for ${partnerName}` : partnerVoted ? `${partnerName} wants a rematch` : 'Play a rematch'}
    icon={iVoted ? undefined : <RotateCcw size={16} color="#FFFFFF" />}
    disabled={iVoted}
    onPress={onPress}
  />
);
